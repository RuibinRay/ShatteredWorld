'use strict';
// Shattered Worlds — Aster, the Sky-Welder (The Thorn King). A girl who flies on wings of hard light and cuts with the
// light that went into her eyes on the first morning of the Glass Sky. Every dawn and dusk she welds its seams.
//   flight  hold jump in the air: she climbs and hangs there as long as the ring behind her burns; standing still fills it
//   U       Eye Beam: two straight beams from the eyes, they find whoever is ahead       (long range)
//   S+U     Climb: one wing-beat straight up, the gust lifts whoever stands close        (power)
//   I       Sweep: one long beam walks along the ground and leaves a line of fire        (long range)
//   S+I     Loose Feathers: a dozen feathers of light rise, fall and burst               (long range)
//   W+O     The Ring: it opens behind her and twelve thin beams meet in one point        (power)
//   S+O     Bright: her eyes open all the way       O  Six Wings: she does not have to come down
//   W+I     Weld the Sky: she is gone; high up a line of light draws itself across the whole sky; then it comes down
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, I = SW.input, art = SW.art, fx = SW.fx, { c1, ease, out, inn, lerp, h2, sfx, show, burst } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs;
  const C = { dk: '#6a3a08', a: '#c07a14', g: '#ffc032', y: '#ffe07a', p: '#fff3c4', w: '#ffffff', ink: '#1a0e04' }, BEAM = [C.a, C.g, C.p, C.w], BC = [C.dk, C.g, C.p], RAD = PI / 180, FUEL = 130;
  const LIGHT = { kind: 'glow', len: 5, amp: 0.6, ramp: ['#6a3a08', '#c07a14', '#ffb828', '#ffdf74', '#fff3c4', '#ffffff'] }, DIM = { kind: 'glow', len: 5, amp: 0.6, ramp: ['#4a2806', '#8a540e', '#c88a20', '#e8b84c', '#ffe08a', '#fff3c4'] };
  const tri = (a, b, c, k) => a * (1 - k) * (1 - 2 * k) + 4 * b * k * (1 - k) + c * k * (2 * k - 1);   // through three poses

  // ================= wings, ring, feathers =================
  // k: 0 raised, 0.5 spread, 1 beaten down; -1 folded. (0, 0) is the shoulder, she faces right, the wing lies to the left
  function wing(k, far) {
    if (k >= 0) k = R(c1(k) * 8) / 8;
    return TH.sc(['asterwing', k, far ? 1 : 0].join(), 104, 104, 70, 52, S => {
      const F = far ? DIM : LIGHT, fold = k < 0, a1 = (fold ? -128 : tri(-118, -160, -204, k)) * RAD, a2 = (fold ? 108 : tri(-98, -184, -236, k)) * RAD, f0 = (fold ? 100 : tri(-92, -178, -240, k)) * RAD, f1 = (fold ? 124 : tri(-206, -232, -272, k)) * RAD, l1 = fold ? 7 : 11, l2 = fold ? 9 : 14, big = fold ? 0.72 : 1;
      const e = [cos(a1) * l1, sin(a1) * l1], w = [e[0] + cos(a2) * l2, e[1] + sin(a2) * l2], m = (f0 + f1) / 2;
      for (let i = 0; i < 5; i++) { const u = i / 4, q = u < 0.5 ? [e[0] * u * 2, e[1] * u * 2] : [lerp(e[0], w[0], u * 2 - 1), lerp(e[1], w[1], u * 2 - 1)]; S.feather(F, q[0], q[1], lerp(f1, m, u), (15 + u * 7) * big, 2.7, { z: i, dark: -0.06 }); }   // the inner ones
      for (let i = 0; i < 6; i++) { const u = i / 5; S.feather(F, w[0], w[1], lerp(m, f0, u), (24 + u * 9 - (i === 5 ? 3 : 0)) * big, 2.9, { z: 6 + i, bend: 0.03 }); }   // the six long ones
      for (let i = 0; i < 5; i++) { const u = i / 4; S.feather(F, lerp(e[0], w[0], u), lerp(e[1], w[1], u), lerp(f1, f0, 0.2 + u * 0.55), (9 + u * 3) * big, 2.2, { z: 13 + i, dark: 0.16 }); }   // the short ones over them
      S.group(TH.mat('metal', '#3a3f4e'), { z: 24, sm: 0.4 }, () => { S.cap(0, 0, 1.8, e[0], e[1], 1.5); S.cap(e[0], e[1], 1.5, w[0], w[1], 1); }); S.px(e[0], e[1], C.g); S.px(w[0], w[1], C.w);   // Elixa's black frame
    }, { edge: far ? '#3a2006' : '#4a2806' });
  }
  const quill = (i, big) => TH.sc(['asterquill', i, big ? 1 : 0].join(), 30, 30, 15, 15, S => { S.rotate(i / 16 * PI * 2); S.feather(LIGHT, big ? -11 : -8, 0, 0, big ? 22 : 16, big ? 3 : 2.3, {}); }, { edge: '#4a2806' }), qdir = a => ((R(a / (PI * 2) * 16) % 16) + 16) % 16;
  // the ring behind her shoulders: how much of it burns shows how long she can stay up
  function ring(ctx, x, y, r, t, full, hot) {
    const n = R(r * 5.2); for (let pass = 0; pass < 3; pass++) for (let i = 0; i < n; i++) { const u = i / n, a = u * PI * 2 - PI / 2, lit = u <= full, f = h2(i, t >> 2) * (hot ? 4 : 2); if (pass === 0) { ctx.fillStyle = lit ? C.dk : '#3a2408'; ctx.fillRect(R(x + cos(a) * r) - 1, R(y + sin(a) * r) - 1, 3, 3); } else if (lit && pass === 1) { ctx.fillStyle = C.g; ctx.fillRect(R(x + cos(a) * (r + f * 0.5)), R(y + sin(a) * (r + f * 0.5)), 2, 2); } else if (lit && i % 2) { ctx.fillStyle = C.w; ctx.fillRect(R(x + cos(a) * r), R(y + sin(a) * r), 1, 1); } }
    for (let i = 0; i < 12; i++) { const a = i * PI / 6 + t * 0.02, u = ((a + PI / 2) / (PI * 2) % 1 + 1) % 1; if (u > full) continue; TH.line(ctx, x + cos(a) * (r + 2), y + sin(a) * (r + 2), x + cos(a) * (r + (i % 3 ? 4 : 6)), y + sin(a) * (r + (i % 3 ? 4 : 6)), 1, C.y); }
  }
  const st = p => p.thA || (p.thA = { k: 0.5, open: 0, fuel: FUEL, t: 0 });
  const EYE = [5, -33];
  const draw = {
    before(ctx, p, x, y, g) {
      const q = st(p), d = p.face, aw = p.awakeT > 0, o = ease(q.open), t = p.t || 0; void g;
      if (!q.big) ring(ctx, x - d * 2, y - 29, 12, t, aw ? 1 : q.fuel / FUEL, aw || p.modeT > 0);
      const pairs = aw ? [[-0.24, -34, 1.08], [0.3, -20, 0.86], [0, -27, 1]] : [[0, -27, 1]];
      for (const far of [1, 0]) for (const [dk, oy, s] of pairs) {
        const k = o < 0.3 ? -1 : c1(q.k + dk + (far ? -0.06 : 0)), w = wing(k, far); ctx.save(); ctx.translate(x - d * (far ? 1 : 4), y + oy); ctx.imageSmoothingEnabled = false; const e = k < 0 ? 1 : 0.62 + 0.38 * o; SW.sculpt.blit(ctx, w, 0, 0, d, 1, s * e, s * e); ctx.restore();
      }
    },
    after(ctx, p, x, y) {
      const d = p.face, t = p.t || 0; if (p.modeT > 0 || p.awakeT > 0) { const ex = x + d * (EYE[0] + 1), ey = y + EYE[1], l = 3 + (t >> 2) % 3; TH.rect(ctx, C.w, ex - 1, ey, 3, 2); TH.line(ctx, ex - d * 1, ey, ex - d * (6 + l), ey - 3, 1, C.y); TH.rect(ctx, C.g, ex + d * 3, ey, 1 + (t >> 1) % 2, 1); }   // her eyes, open
    }
  };

  // ================= flight =================
  const trait = {
    dmg: p => (p.onGround ? 1 : 1.1),
    tick(p, g) {
      const q = st(p), aw = p.awakeT > 0, free = p.state === 'jump' || p.state === 'fall' || p.state === 'airatk' || p.state === 'cast', hold = I.held('jump') && !I.held('attack'); q.t++;
      if (p.onGround) { q.fuel = min(FUEL, q.fuel + (p.state === 'idle' || p.state === 'guard' ? 2.2 : 1.2)); q.air = 0; } else q.air = (q.air || 0) + 1;
      let fly = false;
      if (!p.onGround && free && !p.climbing && g.scene === 'vs') {
        if (hold && p.vy > -2.4 && (aw || q.fuel > 0) && q.air > 8) { fly = true; if (!aw) q.fuel--; p.vy = p.y < 78 ? max(p.vy * 0.5, 0) : lerp(p.vy, -2.2, 0.24); }
        else if (aw && !I.held('down') && p.vy > 0) { fly = true; p.vy = min(p.vy, 0.25 + 0.2 * sin(q.t * 0.12)); }   // Six Wings: she hangs in the air by herself
        else if (I.held('jump') && !I.held('attack') && p.vy > 1.4) p.vy = 1.4;   // burnt out: she still glides
      }
      const spread = !p.onGround || p.state === 'cast' || p.state === 'ult' || p.state === 'awaken' || p.state === 'charge' || (p.state === 'dash');
      q.open = c1(q.open + (spread ? 0.16 : -0.1)); if (q.beat > 0) { q.beat--; q.k = 1 - q.beat / 12; } else if (fly) q.k = 0.5 + 0.5 * sin(q.t * 0.34); else q.k += ((p.onGround ? 0.35 : p.vy < 0 ? 0.75 : 0.22) - q.k) * 0.2;
      if (fly && q.t % 9 === 0) { const x = p.x - p.face * (14 + h2(q.t, 1) * 14), y = p.y - 26 - h2(q.t, 2) * 10, i = qdir(PI / 2 + h2(q.t, 3)); show(g.zone, x, y, 22, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - t / 22; TH.blit(ctx, quill(i), sx + sin(t * 0.2) * 3, sy + t * 0.9); }); }
    }
  };

  // ================= the moves =================
  // how far a beam goes from (x, y) along (dx, dy) before the floor, a wall or its own reach stops it
  function reach(z, x, y, dx, dy, far) { let L = far; if (dy > 0.001) L = min(L, (N.floorY(z, x, y) - y) / dy); if (dx > 0.001) L = min(L, (z.pw - 2 - x) / dx); else if (dx < -0.001) L = min(L, (x - 2) / -dx); return max(8, L); }
  const flare = (ctx, x, y, r, t) => { TH.star(ctx, x, y, r * 0.3, r * 1.2, 6, t * 0.4, C.g); TH.star(ctx, x, y, r * 0.2, r * 0.8, 6, t * 0.4 + 0.3, C.w); };
  const embers = (z, x, y, n) => { for (let i = 0; i < n; i++) N.part(x + (h2(i, x) - 0.5) * 8, y, i % 2 ? C.g : C.p, (h2(i, y) - 0.5) * 3, -1 - h2(i, 7) * 2.4, 16, 1, 0.16); };

  function eyes(p, z, dmg, up) {
    const d = p.face, a = up ? -0.7 : TH.aim(p, z, EYE[0], EYE[1], p.onGround ? -0.7 : -0.3, p.onGround ? 0.2 : 1.15), hs = [new Set(), new Set()], v0 = { L: 0 }; sfx('zap'); fx.shake(2, 5); N.pose(p, 'guard', 0, 16);
    show(z, p.x, p.y, 16, (ctx, sx, sy, t) => {
      const k = t < 3 ? t / 3 : t > 11 ? 1 - (t - 11) / 5 : 1, ex = sx + d * EYE[0], ey = sy + EYE[1], L = v0.L * c1(t / 2), w = 5 * k, nx = -sin(a), ny = cos(a);
      for (const s of [-1, 1]) { const ox = nx * s * 1.6 * d, oy = ny * s * 2.4, x1 = ex + cos(a) * L * d + ox, y1 = ey + sin(a) * L + oy; TH.beam(ctx, ex + ox * 0.4, ey + oy * 0.4, x1, y1, max(1, w), BEAM, t + s); }
      flare(ctx, ex, ey, 6 * k, t); flare(ctx, ex + cos(a) * L * d, ey + sin(a) * L, 9 * k, t + 3);
    }, { on: p, hurts: true, tick(v) {
      const x = p.x + d * EYE[0], y = p.y + EYE[1], dx = cos(a) * d, dy = sin(a); v0.L = reach(z, x, y, dx, dy, 270); if (p.state === 'hurt') { v.gone = true; return; }
      if (v.t === 2 || v.t === 8) { const i = v.t === 2 ? 0 : 1; TH.hitLine(x, y, x + dx * v0.L, y + dy * v0.L, 12, dmg, { hitSet: hs[i], kx: d * (i ? 2.6 : 0.8), ky: i ? -1.6 : -0.6, stun: i ? 24 : 18 }); embers(z, x + dx * v0.L, y + dy * v0.L, 4); }
    } });
  }
  function climb(p, z, dmg) {
    const q = st(p), x = p.x, y = p.y, hs = new Set(); q.fuel = FUEL; q.beat = 12; q.open = 1; p.vy = -9.4; p.onGround = false; p.iframes = max(p.iframes, 8); sfx('dash'); sfx('heavy'); fx.shake(4, 8); N.pose(p, 'jump', 0, 14); fx.dust(x, y, 8);
    N.hit(x - 40, y - 44, 80, 48, dmg, { ky: -7.6, kx: 0, stun: 36, launch: true, heavy: true, hitSet: hs, srcX: x });
    show(z, x, y, 22, (ctx, sx, sy, t) => {   // the beat: two curved strokes of light pressed down and out, feathers left in the air
      const k = t / 22; ctx.globalAlpha = 1 - ease((k - 0.4) / 0.6);
      for (const s of [-1, 1]) { TH.arc(ctx, sx + s * 6, sy - 34 + k * 26, 34 + k * 16, 0.15, 1.45, 9 * (1 - k * 0.6), [C.a, C.g, C.p], s, 0.8); TH.line(ctx, sx + s * (12 + k * 40), sy - 1, sx + s * (26 + k * 52), sy - 1, 2, [C.a, C.p]); }
      for (let i = 0; i < 7; i++) { const u = out(k), X = sx + (h2(i, 4) - 0.5) * 90 * u, Y = sy - 20 - h2(i, 6) * 50 * u + k * k * 20; TH.blit(ctx, quill(qdir(h2(i, 8) * 6 + t * 0.12)), X, Y); }
    });
    z.shots.push(new N.Vis(x, y, 12, (ctx, sx, sy, t) => { ctx.save(); ctx.globalAlpha = 1 - t / 12; TH.line(ctx, R(p.x - (x - sx)), sy + (p.y - y) - 4, sx, sy, 12 - t, [C.g, C.p, C.w], { taper: 1 }); ctx.restore(); }, v => { if (v.t === 5) N.hit(p.x - 26, p.y - 40, 52, 50, R(dmg * 0.5), { ky: -5.4, stun: 30, launch: true, hitSet: new Set(), srcX: p.x }); }));
  }
  // a line of fire on the ground from x0 to x1 (it grows while the beam walks), and what stands in it
  function fireLine(z, p, gy, f, dmg) {
    const d = f.d; show(z, f.x0, gy, 104, (ctx, sx, sy, t) => {
      const n = abs(f.x1 - f.x0), a = min(1, (104 - t) / 24);
      for (let i = 0; i < n; i += 2) { const h = (3 + h2(i, t >> 2) * 9 + 5 * sin(i * 0.3 + t * 0.25)) * a * min(1, (n - i) / 10 + 0.3); if (h < 1) continue; const X = sx + d * i; TH.rect(ctx, C.a, X - 1, sy - h, 3, h); TH.rect(ctx, C.g, X, sy - h * 0.75, 2, h * 0.75); if (i % 4 === 0) TH.rect(ctx, C.w, X, sy - h * 0.36, 1, h * 0.36); }
      TH.rect(ctx, C.p, min(sx, sx + d * n), sy - 1, n, 1);
    }, { hurts: true, tick(v) { if (v.t > 30 && v.t % 16 === 0 && v.t < 96) N.hit(min(f.x0, f.x1), gy - 16, abs(f.x1 - f.x0), 18, max(1, R(dmg * 0.16)), { ky: -0.4, kx: 0, stun: 12, srcX: p.x }); } });
  }
  function sweep(p, z, dmg) {
    const d = p.face, hs = new Set(), f = { x0: p.x + d * 22, x1: p.x + d * 22, d }, gy = N.floorY(z, p.x + d * 20, min(p.y, 14 * 16) - 4), n = 26, o = { x: f.x0 }; sfx('charge'); sfx('zap'); fireLine(z, p, gy, f, dmg);
    z.shots.push(new N.Drive(p, n + 6, t => {
      p.vx = 0; if (!p.onGround) p.vy = min(p.vy, 0.3); p.pose = ['special', 1]; const k = c1(t / n), X = SW.clamp(p.x + d * lerp(22, 196, ease(k)), 6, z.pw - 6); o.x = X; if ((X - f.x1) * d > 0) f.x1 = X; if (t % 3 === 0) { embers(z, X, gy - 2, 3); fx.shake(1, 3); } if (t % 8 === 0) sfx('zap');
      if (t <= n) N.hit(X - 13, gy - 46, 26, 48, dmg, { kx: d * 2.2, ky: -3.2, stun: 30, heavy: true, hitSet: hs, status: { burn: 2 }, srcX: X - d * 10 });
    }));
    show(z, p.x, p.y, n + 6, (ctx, sx, sy, t) => { const hx = sx + d * 13, hy = sy - 25, X = sx + (o.x - p.x), Y = sy + (gy - p.y), w = t > n ? 5 * (1 - (t - n) / 6) : 5; TH.beam(ctx, hx, hy, X, Y, max(1, w), BEAM, t); flare(ctx, hx, hy, 7, t); TH.star(ctx, X, Y - 2, 5, 15 + (t % 3) * 2, 7, t * 0.5, C.g); TH.star(ctx, X, Y - 2, 3, 9, 7, t * 0.5 + 0.3, C.w); }, { on: p, while: () => p.state === 'cast' });
  }
  function feathers(p, z, dmg) {
    const d = p.face, q = st(p), x0 = p.x - d * 4, y0 = p.y - 34; q.beat = 12; q.open = 1; sfx('swing'); sfx('dash'); fx.ring(p.x, p.y - 24, C.g, 4, 40, 14);
    for (let i = 0; i < 12; i++) {
      const vy = -5 - h2(i, 3) * 1.8, g = 0.27, T = (-vy + Math.sqrt(vy * vy + 2 * g * 36)) / g, to = 22 + i * 18 + h2(i, 9) * 8;
      N.shot(p, z, 'dawnlight', { x: x0 - d * h2(i, 5) * 10, y: y0 - h2(i, 6) * 8, vx: d * to / T, vy, g, life: 80, w: 10, h: 10, dmg, kx: 0.8, ky: -2.2, stun: 24, paint(ctx, x, y, s) { TH.guard(() => TH.blit(ctx, quill(qdir(Math.atan2(s.vy, s.vx)), true), x, y))(ctx); }, onEnd(gg, zz) { burst(zz, this.x, this.y - 2, { r: 11, n: 5, cols: BC, life: 14 }); N.hit(this.x - 14, this.y - 18, 28, 22, max(1, R(dmg * 0.5)), { ky: -2.4, stun: 20, srcX: this.x }); } });
    }
  }
  function theRing(p, z, dmg) {
    const d = p.face, e = TH.near(p, z, 230), q = st(p), T = { x: e ? e.x : p.x + d * 130, y: e ? e.y - 16 : p.y - 18 }; q.big = 44; sfx('charge'); p.iframes = max(p.iframes, 6);
    z.shots.push(new N.Drive(p, 42, t => {
      p.vx *= 0.6; if (!p.onGround) p.vy = min(p.vy, 0.2); p.pose = t < 14 ? ['charge', 0] : ['special', 1]; if (e && !e.dead && t < 24) { T.x = lerp(T.x, e.x, 0.3); T.y = lerp(T.y, e.y - 16, 0.3); }
      if (t >= 12 && t < 24) { if (t % 3 === 0) { sfx('zap'); N.hit(T.x - 13, T.y - 15, 26, 30, max(1, R(dmg * 0.1)), { ky: -0.6, kx: 0, stun: 22, srcX: T.x }); } }
      if (t === 32) { fx.flash('#fff3c4', 6); fx.shake(8, 14); sfx('explode'); sfx('perfect'); burst(z, T.x, T.y, { r: 34, n: 18, cols: BC, life: 26, chip: 'line' }); N.hit(T.x - 32, T.y - 32, 64, 64, R(dmg * 0.7), { ky: -6, kx: d * 3, stun: 40, heavy: true, launch: true, srcX: T.x - d * 8 }); }
    }, () => { q.big = 0; }));
    show(z, p.x, p.y, 44, (ctx, sx, sy, t) => {
      const cx = sx - d * 4, cy = sy - 30, r = lerp(12, 31, out(t / 10)) * (t > 34 ? 1 - (t - 34) / 14 : 1), X = sx + T.x - p.x, Y = sy + T.y - p.y; ring(ctx, cx, cy, max(4, r), t * 2, 1, true);
      for (let i = 0; i < 12; i++) { const s = 11 + i; if (t < s || t > 33) continue; const a = i * PI / 6 + t * 0.03, k = c1((t - s) / 3), x0 = cx + cos(a) * r, y0 = cy + sin(a) * r; TH.line(ctx, x0, y0, lerp(x0, X, k), lerp(y0, Y, k), t > 28 ? 3 : 2, t > 28 ? [C.g, C.w] : [C.a, C.p]); TH.rect(ctx, C.w, x0 - 1, y0 - 1, 3, 3); }
      if (t > 14 && t < 33) { const u = (t - 14) / 19; flare(ctx, X, Y, 6 + u * 12, t); TH.oval(ctx, X, Y, 26 * (1 - u) + 4, 26 * (1 - u) + 4, C.p, 1, { sk: 4, a: t * 0.2 }); }
    }, { on: p, while: v => p.state === 'cast' || v.t > 32 });
  }
  // the last blow of her string: a palm of light
  const fin = (p, z, d) => { const x = p.x + p.face * 26, y = p.y - 22; burst(z, x, y, { r: 20, n: 10, cols: BC, chip: 'line' }); N.hit(x - 22, y - 22, 44, 44, d, { kx: p.face * 5, ky: -3.4, stun: 30, heavy: true, srcX: p.x }); sfx('zap'); };

  // ================= WELD THE SKY =================
  const LEN = 196, FIN = 142, UP = 16, L0 = 40, L1 = 112;
  function weld(p, z, foes, dmg) {
    const s = p.st; if (s === 4) { st(p).open = 1; sfx('charge'); }
    if (s === UP) { sfx('dash'); sfx('explode'); fx.shake(6, 12); fx.dust(p.x, p.y, 14); }
    if (s >= UP && s < FIN) { p.thHide = 3; p.iframes = max(p.iframes, 3); }
    if (N.every(p, 30, 70, 8)) foes.forEach(e => { const b = e.box(); embers(z, b.x + b.w / 2, b.y, 6); N.hurt(e, dmg, { ky: -0.4, stun: 30 }); });   // the sparks that fall from it
  }
  const film = AP => {
    const D2 = AP.draw, sky = () => G.cam.y + 30, F = { x: 0 };
    const seam = (ctx, k, wide, t) => {   // the welded line across the sky, k 0-1 of it done
      const n = R(SW.W * k), y = 30; for (let x = 0; x < n; x += 2) { const hot = c1(1 - (n - x) / 150), j = R(sin(x * 0.05) * 3 + sin(x * 0.021 + 1) * 4), w = 1 + wide * (0.8 + 0.4 * h2(x, t >> 1)); TH.rect(ctx, C.a, x, y + j - w - 1, 2, w * 2 + 2); TH.rect(ctx, hot > 0.2 || wide > 1 ? C.p : C.g, x, y + j - w * 0.6, 2, max(1, w * 1.2)); if (hot > 0.5 || wide > 2) TH.rect(ctx, C.w, x, y + j - w * 0.3, 2, max(1, w * 0.6)); }
      return [n, y + R(sin(n * 0.05) * 3 + sin(n * 0.021 + 1) * 4)];
    };
    return {
      len: LEN, fin: FIN, bu: 112, own: 74, cu0: 16, cu1: 34, c: [C.p, C.g, C.a, C.w], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [3, 1.9, 0.9, 'hero', 0, -14], [15, 2.2, 1, 'hero', 0, -16], [22, 1, 1, 'hero', 0, -40], [L0, 1, 0.5, 'hero'], [L1, 1, 0.5, 'target'], [L1 + 14, 1.5, 1, 'target', 0, -10], [FIN - 2, 1.7, 1, 'target', 0, -14], [FIN, 1, 0.4, 'target'], [FIN + 26, 1.15, 0.4, 'hero'], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 4, to: 34, c1: C.p, c2: C.a, tag: 'THE THORN KING', glyph(ctx, x, y, t) { ring(ctx, x, y, 7, R(t * 60), 1, false); } }),
      every(s, { p }) {
        if (s === UP) AP.fx({ x: p.x, y: p.y, life: 26, draw(ctx, q, x, y, t) { ctx.globalAlpha = 1 - ease((t - 0.35) / 0.65); const w = 20 * (1 - t * 0.7); TH.rect(ctx, C.a, x - w / 2 - 1, 0, w + 2, y); TH.rect(ctx, C.g, x - w / 2, 0, w, y); TH.rect(ctx, C.w, x - w / 5, 0, w * 0.4, y); TH.star(ctx, x, y - 4, 8, 34 * (1 - t), 9, 0.3, C.p); } });
        if (s >= L0 && s < L1 && s % 6 === 0) sfx('zap'); if (s === L1) sfx('roar'); if (s === L1 + 12) sfx('charge');
        if (s === FIN + 14) { const f = p; AP.fx({ x: f.x, y: f.y, life: 40, back: true, draw(ctx, q, x, y, t) { ctx.globalAlpha = 1 - t; TH.rect(ctx, C.y, x - 9 * (1 - t), 0, 18 * (1 - t), y); } }); }
      },
      build() {}, finish({ p, cx, gy }) {
        F.x = cx; AP.stop(9); fx.shake(14, 30); sfx('explode'); sfx('heavy'); sfx('perfect'); fx.flash('#ffffff', 10);
        AP.fx({ x: cx, y: gy, life: 46, draw(ctx, q, x, y, t) {   // it comes down, as wide as a street
          const w = 74 * (t < 0.08 ? t / 0.08 : 1 - ease((t - 0.3) / 0.7)), s = R(t * 46); if (w < 1) return; TH.rect(ctx, C.dk, x - w - 4, 0, w * 2 + 8, y); TH.rect(ctx, C.a, x - w - 2, 0, w * 2 + 4, y); TH.rect(ctx, C.g, x - w, 0, w * 2, y); TH.rect(ctx, C.p, x - w * 0.74, 0, w * 1.48, y); TH.rect(ctx, C.w, x - w * 0.4, 0, w * 0.8, y);
          for (let i = 0; i < 26; i++) { const X = x + (h2(i, 3) - 0.5) * w * 2, Y = ((h2(i, 5) + s * 0.07 * (0.6 + h2(i, 8))) % 1) * y; TH.rect(ctx, i % 3 ? C.w : C.g, X, Y, 1 + (i % 2), 14 + h2(i, 9) * 26); }
          for (let i = 0; i < 16; i++) { const a = -PI * h2(i, 21), r = (20 + h2(i, 22) * 90) * out(t * 1.6); TH.line(ctx, x + cos(a) * r, y + sin(a) * r * 0.6, x + cos(a) * (r + 9), y + sin(a) * (r + 9) * 0.6, 2, [C.g, C.w]); }
          TH.rect(ctx, C.w, x - w * 1.5, y - 3, w * 3, 3); TH.rect(ctx, C.g, x - w * 1.9, y - 1, w * 3.8, 1);
        } });
        p.thHide = 0; void sky; void D2;
      },
      pose(s) { return s < UP ? ['charge', (s >> 2) % 2] : s < FIN + 14 ? ['jump', 0] : s < FIN + 26 ? ['fall', 0] : ['cheer', 0]; },
      look(s) {
        const L = {}; if (s >= UP + 8 && s < FIN) { L.grade = ['#2a2050', 0.62 * c1((s - UP - 8) / 14)]; L.vig = 0.35; }
        if (s === FIN || s === FIN + 1) L.impact = 'neg'; else if (s === FIN + 2 || s === FIN + 3) { L.impact = 'gold'; } else if (s > FIN + 3 && s < FIN + 16) { L.lines = 26; L.lineCol = C.p; }
        if (s >= L0 && s < FIN) L.draw = (ctx, o) => { const k = c1((s - L0) / (L1 - L0)), wide = s < L1 ? 0.6 : 0.6 + inn((s - L1) / (FIN - L1)) * 16, z = o.zm && o.zm.z > 1.02; if (z && s < L1) return; const [x, y] = seam(ctx, k, wide, s); if (k < 1) { TH.star(ctx, x, y, 6, 22 + (s % 3) * 4, 8, s * 0.5, C.g); TH.star(ctx, x, y, 4, 13, 8, s * 0.5 + 0.3, C.w); for (let i = 0; i < 40; i++) { const b = (h2(i, 3) * 34 + s) % 34, sx = x - (b * 6.6) + (h2(i, 4) - 0.5) * 30, sy = y + b * b * 0.16 + b * 0.8; if (sx > 0) TH.rect(ctx, i % 3 ? C.g : C.w, sx, sy, 2, 2); } } };
        return L.grade || L.impact || L.draw || L.lines ? L : null;
      }
    };
  };

  TH.hero('aster', {
    hero: { name: 'Aster', alias: 'The Sky-Welder', title: 'Warden of the Glass Sky', energy: 'Dawnlight', color: '#ffc032', colorHi: '#fff3c4', element: 'Light / Flight', sig: 'The Ring', combo: 'swift', route: 'nyra', pitch: 1.2, trait: 'aloft', blurb: 'She looked at the first dawn without the glass.\nHold jump to fly. She hits harder from the air.' },
    style: { name: 'dawnlight', def: { c: ['#ffc032', '#fff3c4', '#c07a14'], shape: 'ray', g: 0.02, spd: 1.7, life: 20, drag: 0.94 } },
    moves: {
      u: { id: 'eye_beam', name: 'Eye Beam', dmg: 7, desc: 'Two straight beams from the eyes. They find whoever is ahead, high or low.', cast: eyes },
      su: { id: 'sky_climb', name: 'Climb', dmg: 13, desc: 'One wing-beat straight up. The gust lifts whoever stands close, and her ring is full again.', cast: climb },
      i: { id: 'light_sweep', name: 'Beam Sweep', dmg: 26, desc: 'One long beam walks along the ground and leaves a line of fire behind it.', cast: sweep },
      si: { id: 'loose_feathers', name: 'Loose Feathers', dmg: 9, desc: 'A dozen feathers of light rise from her wings, fall ahead of her and burst.', cast: feathers },
      sig: { id: 'the_ring', name: 'The Ring', dmg: 46, desc: 'The ring behind her opens and twelve thin beams meet in one point.', cast: theRing },
      ult: { id: 'weld_the_sky', name: 'Weld the Sky', dmg: 5, desc: 'She is gone. High up, a line of light draws itself across the whole sky. Then it comes down, as wide as a street.', fn: weld }
    },
    mode: ['bright_form', 'Bright'], awaken: ['six_wings', 'Six Wings', 'Awakening: +40% damage and super armour for 15 s. Six wings, and she does not have to come down.'], trait, fin, draw, film,
    lines: [['Look up.', '上を見て。', 'Mira hacia arriba.', '抬头看。'], ['Hold still. This is hot.', '動かないで。熱いから。', 'Quieto. Esto quema.', '别动，很烫的。'], ['Mind the light.', '光に気をつけて。', 'Cuidado con la luz.', '小心，有光。']],
    rig: { head: 'aster', sc: 0.98, limb: 3, bulk: 6, outline: '#1a1210', trailLen: 6, trailW: 3, c: { skin: '#a8683e', hair: '#d8dce8', top: '#ece8e0', arm: '#ece8e0', fore: '#f8f6f0', hand: '#a8683e', pants: '#d4d0cc', boots: '#ffffff', belt: '#e0a830', chest: '#ffc032', trail: '#ece8e0', eye: '#ffffff', glow: '#fff3c4' } }, borrow: 'mira',
    look: {
      kinds: 'RPRRP', chain: 'jab kick heel palm', matter: 'volt', form: 'halo', swing: 'palm', pose: 'skyfist', weight: '01112', ultForm: 'pillar', bal: [1.47, 1.27],
      motifs: { eye_beam: 'burst', sky_climb: 'rise', light_sweep: 'slash', loose_feathers: 'throw' },
      emblem: [[2, TH.po('0,-1 -4,-7 -11,-10 -9,-5 -12,-3 -8,-1 -11,3 -6,3 -8,7 -3,5 0,9 3,5 8,7 6,3 11,3 8,-1 12,-3 9,-5 11,-10 4,-7')], [4, TH.po('0,-2 -4,-5 -8,-7 -6,-3 -7,-1 -3,2 0,6 3,2 7,-1 6,-3 8,-7 4,-5')], [1, TH.di(3.2, 0, -2)], [4, TH.di(1.8, 0, -2)]],
      own: { 2: ['glow', '#ffb828'], 4: ['glow', '#fff3c4'] }, debris: [['feather', 'glow', '#ffd24a'], ['star', 'glow', '#fff3c4']],
      stage: { em: 'sun2', sk: 'spires', dr: 'feather', top: '#1a1440', hor: '#d88a30', open: 'rise' }, blow: { a: 'rays', b: 'pillar', z: 1 }
    },
    tr: {
      'The Sky-Welder': ['La Soldadora del Cielo', '焊天者'], 'Warden of the Glass Sky': ['Guardiana del Cielo de Cristal', '玻璃天穹的守望者'], 'Dawnlight': ['Luz del Alba', '晨光'], 'Light / Flight': ['Luz / Vuelo', '光 / 飞行'],
      'She looked at the first dawn without the glass.': ['Miró el primer amanecer sin el cristal.', '她没戴墨镜，直视了第一个黎明。'], 'Hold jump to fly. She hits harder from the air.': ['Mantén salto para volar. En el aire pega más fuerte.', '按住跳跃即可飞行，在空中威力更强。'],
      'Eye Beam': ['Rayo Ocular', '目光射线'], 'Two straight beams from the eyes. They find whoever is ahead, high or low.': ['Dos rayos rectos desde los ojos. Encuentran a quien esté delante, arriba o abajo.', '双眼射出两道光束，无论高低都会对准前方的敌人。'],
      'Climb': ['Ascenso', '振翅高升'], 'One wing-beat straight up. The gust lifts whoever stands close, and her ring is full again.': ['Un aletazo hacia arriba. La ráfaga levanta a quien esté cerca y su anillo vuelve a llenarse.', '一次振翅直冲而上，气流掀起身旁的敌人，光环重新充满。'],
      'Beam Sweep': ['Barrido de Luz', '横扫光束'], 'One long beam walks along the ground and leaves a line of fire behind it.': ['Un largo rayo recorre el suelo y deja una línea de fuego.', '一道长光束沿地面扫过，留下一线火焰。'],
      'Loose Feathers': ['Plumas Sueltas', '散落光羽'], 'A dozen feathers of light rise from her wings, fall ahead of her and burst.': ['Una docena de plumas de luz se alzan de sus alas, caen delante de ella y estallan.', '十二片光羽从翅膀升起，落在前方爆开。'],
      'The Ring': ['El Anillo', '光环'], 'The ring behind her opens and twelve thin beams meet in one point.': ['El anillo a su espalda se abre y doce rayos finos se cruzan en un punto.', '背后的光环张开，十二道细光汇于一点。'],
      'Weld the Sky': ['Soldar el Cielo', '焊接天空'], 'Bright': ['Brillo', '明亮'], 'Six Wings': ['Seis Alas', '六翼'],
      'Awakening: +40% damage and super armour for 15 s. Six wings, and she does not have to come down.': ['Despertar: +40% de daño y superarmadura durante 15 s. Seis alas, y no tiene por qué bajar.', '觉醒：15秒内伤害+40%并获得霸体。六翼展开，不必落地。']
    },
    ultTr: ['Desaparece. Muy arriba, una línea de luz se dibuja por todo el cielo. Luego baja, ancha como una calle.', '她消失了。高空中，一道光线划过整片天空，然后落下，宽如一条街。']
  });
  art.HEADS.aster = ['.h.hh......', '.hhhhhhh...', 'hhhhhhhhh..', '.hhhhhhhhh.', 'hhhhhssss..', '.hhhssses..', '.hHsssssss.', '..Sssssss..', '..Ssssss...', '...Sss.....'];
  void abs;
})();
