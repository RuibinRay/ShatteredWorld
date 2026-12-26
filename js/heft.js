'use strict';
// Shattered Worlds — weight (2026-12-26, the user: "some of skills look heavier, and the weight"). A heavy blow is told by
// what it does to the world, not by a bigger flash: the floor splits and is thrown up on edge in the stage's own colours,
// dust runs out along the ground, pebbles jump, the picture drops with the blow and settles, a low thud comes under it, and
// from the heaviest a second, smaller shock follows. Before a heavy skill the grit round the feet lifts off the floor; a
// fighter who is thrown down breaks the floor where they land; what falls from high up throws its shadow first.
// Draw-only: no timing, hit box, damage, hit-stop, state or random number that a fight reads. Loaded after js/skill-show.js.
// SW.heft.on = false turns it off.
(function () {
  const SW = window.SW, G = SW.game, fx = SW.fx, V = SW.versus, S = SW.sculpt, W = SW.wild, D = SW.data, art = SW.art, P = SW.Player && SW.Player.prototype, Z = SW.Zone && SW.Zone.prototype;
  if (!S || !W || !W.crash || !P || !Z || !G || !fx) return;
  const HF = SW.heft = { on: true }, { h2 } = S, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, R = Math.round, floor = Math.floor, c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // ================= how heavy each hero's skills are: U, S+U, I, S+I, W+O (0 none, 1 firm, 2 heavy, 3 the ground gives way) =================
  const T = {
    brakk: '23233', brann: '31333', hollis: '21330', oda: '12230', tor: '12331', taro: '12331', mako: '22131', garo: '10223', ashka: '12232', dune: '12232', bando: '10313', tarn: '12023', ferra: '10232', aldric: '20332', tarek: '11332',
    vega: '22322', ivo: '12032', hart: '10231', kova: '21331', kael: '01321', fenn: '02132', pyra: '11322', nami: '10223', maren: '11223', slick: '11313', thorne: '02232', pell: '00301', ume: '01131', dyna: '22232', gale: '01131', vex: '01131',
    convergence: '11333', itsuki: '10332', itsuki2: '22333', nyra: '01122', isolde: '01232', moro: '01022', rook: '11131', jax: '11121', elixa: '11231', opal: '02132', lin: '11021', orin: '11122', kestra: '10122', yara: '10111', lux: '10211', isa: '01121',
    vesna: '10221', ryo: '10121', sen: '10212', noct: '10211', kiri: '10111', mika: '11121', tessa: '10112', sora: '11121', apis: '10121', hex: '10121', fumi: '11221', zara: '10121', coda: '11121', mira: '10111', corvin: '10111', vesper: '10201', sable: '10231', rue: '11121'
  };
  HF.OF = (id, n) => +((T[id] || '11111')[n] || 0);
  const BIG = new Set('brakk brann hollis oda tor taro mako garo ashka dune bando tarn ferra aldric tarek vega itsuki2'.split(' '));   // heavy bodies: their jumps land hard, their last punch shakes the floor

  // ================= the floor of this stage as a stone to break =================
  const rgb = h => { const n = parseInt(h.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }, hex = c => '#' + ((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1), mix = (a, b, k) => hex(rgb(a).map((v, i) => R(v + (rgb(b)[i] - v) * k)));
  const FL = {};
  const floorOf = z => {
    const id = (z && z.theme) || 'arena'; if (FL[id]) return FL[id];
    const t = (art.themes && art.themes[id]) || {}, ok = c => (typeof c === 'string' && /^#[0-9a-f]{6}/i.test(c) ? c.slice(0, 7) : null), a = ok(t.a) || '#5a6076', b = ok(t.b) || '#484e62', top = ok(t.top) || '#8a92a8', hi = ok(t.hi) || '#c8d0e0', deep = ok(t.deep) || '#161a26';
    return (FL[id] = { rock: { kind: 'stone', len: 5, amp: 1.1, ramp: [mix(deep, '#000000', 0.45), mix(deep, b, 0.45), b, a, mix(a, top, 0.5), top, mix(top, hi, 0.6)] }, dust: { kind: 'plain', ramp: [mix(a, top, 0.2), mix(a, top, 0.4), mix(a, top, 0.65), top, mix(top, hi, 0.35), mix(top, hi, 0.7), hi] }, dark: mix(deep, '#000000', 0.6), lit: mix(top, hi, 0.5), mid: mix(deep, b, 0.3) });
  };
  let nid = 0; const idOf = F => F.id || (F.id = ++nid);

  // cracks running down into the ground from where it was struck. (0, 0) on the floor. open 0-1, len 0-1
  HF.crack = (F, R0, len, open, sd) => {
    const r = R(R0), w = r * 2.9 + 8, h = r * 1.15 + 10, kl = R(len * 4), ko = R(open * 5); if (ko <= 0) return null;
    return S.get(['HC', idOf(F), r, kl, ko, sd % 3].join(), w, h, w / 2, 4, () => {
      const run = (x, y, a, l, wd, n, i) => {   // one crack: a jagged strip, thinner to its end, with a fork
        const A = [], B = []; let px = x, py = y; const lx = cos(a), ly = sin(a), m = max(2, R(l / 6)); for (let j = 0; j <= m; j++) { const u = j / m, o = j ? (h2(j, i * 7 + sd) - 0.5) * 5 : 0; px = x + lx * l * u - ly * o; py = y + ly * l * u + lx * o; const q = wd * (1 - u) + 0.4; A.push([px - ly * q, py + lx * q]); B.push([px + ly * q, py - lx * q]); if (n && j === R(m * 0.45)) run(px, py, a + (h2(i, sd + 3) > 0.5 ? 0.75 : -0.75), l * 0.45, wd * 0.6, 0, i + 20); }
        const pts = A.concat(B.reverse()); S.poly(pts.map(p => [p[0] + 0.6, p[1] + 1.2]), F.lit); S.poly(pts, F.dark); };
      const N = 7, L = kl / 4, O = ko / 5; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = 0.1 + u * (PI - 0.2) + (h2(i, sd) - 0.5) * 0.24, sd0 = abs(cos(a)), l = r * (0.42 + 0.95 * sd0 * sd0) * (0.75 + 0.5 * h2(i, sd + 1)) * L; run((h2(i, sd + 2) - 0.5) * r * 0.3, 0, a * 0.55 + (cos(a) > 0 ? 0 : PI * 0.45), l, (1.1 + 1.5 * h2(i, sd + 4)) * O * (r / 30 + 0.45), i % 2 === 0, i); }
      S.poly(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * PI * 2; return [cos(a) * r * 0.44 * O, 1 + sin(a) * r * 0.1 * O + (sin(a) > 0 ? r * 0.06 : 0)]; }), F.dark);
    }, { edge: false, lines: false });
  };

  // ================= the picture drops with the blow and settles =================
  let k0 = -99, kx = 0, ky = 0;
  HF.kick = (x, y) => { const f = SW.frame - k0, left = f < 26 ? Math.exp(-f / 6) : 0; if (abs(ky) * left > y * 1.15) return; k0 = SW.frame; kx = x; ky = y; };
  const kickNow = () => { const f = SW.frame - k0; if (f < 0 || f > 34) return null; const e = Math.exp(-f / 6.5), c = cos(max(0, f - 2) * 0.62); return [R(kx * e * c), R(ky * e * c)]; };
  const _zd = Z.draw;
  let pass = 0;
  Z.draw = function (ctx, cam, g) {
    let c = cam; pass++;
    if (HF.on) try { const k = kickNow(); if (k && (k[0] || k[1])) c = Object.assign({}, cam, { x: cam.x + k[0], y: cam.y - k[1] }); } catch (e) { HF.on = false; console.error('heft', e); }
    const a = [...arguments]; a[1] = c; return _zd.apply(this, a);
  };

  // ================= the thud: a low drop and the rumble of the floor (synthesised) =================
  let sAt = -99;
  const au = () => { const a = SW.audio; return a && a.ctx && a.sfxG && a.noiseBuf ? a : null; };
  HF.thud = w => {
    const a = au(); if (!a || SW.frame - sAt < 7) return; sAt = SW.frame;
    try {
      const c = a.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), d = 0.2 + w * 0.12; o.type = 'sine'; o.frequency.setValueAtTime(96 - w * 10, t); o.frequency.exponentialRampToValueAtTime(27, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 + w * 0.12, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(a.sfxG); o.start(t); o.stop(t + d + 0.02);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), q = c.createGain(), e = 0.18 + w * 0.16; s.buffer = a.noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(420 + w * 90, t); f.frequency.exponentialRampToValueAtTime(70, t + e); q.gain.setValueAtTime(0.09 + w * 0.07, t); q.gain.exponentialRampToValueAtTime(0.0001, t + e); s.connect(f); f.connect(q); q.connect(a.sfxG); s.start(t, h2(SW.frame, 5)); s.stop(t + e + 0.02);
    } catch (e) { /* best effort */ }
  };

  // ================= a blow on the floor =================
  const push = o => { fx.list.push(Object.assign({ vx: 0, vy: 0, g: 0, sd: SW.frame % 991, f0: SW.frame }, o)); };
  const solid = (z, x, y) => { try { return z.hit(x - 1, y + 3, 2, 12); } catch (e) { return false; } };
  // the floor under (x, y), at most `far` below; null when there is none
  const under = (z, x, y, far) => { for (let d = 0; d <= far; d += 4) if (z.hit(x - 1, y + d, 2, 4)) { let yy = y + d; while (yy > y - 8 && z.hit(x - 1, yy - 1, 2, 1)) yy--; return yy + (z.hit(x - 1, yy, 2, 1) ? 0 : 1); } return null; };
  HF.slam = (x, y, w, o) => {   // w 1-3
    const z = G.zone; if (!HF.on || !z || !z.hit) return; o = o || {};
    if (!solid(z, x, y)) { push({ k: 'HFD', x, y, r: 9 + w * 3, w, life: 20, max: 20 }); HF.kick((o.dir || 0) * w * 0.6, 1 + w); HF.thud(w - 0.5); return; }
    let r = [14, 20, 31, 44][w]; while (r > 14 && !(solid(z, x - r, y) && solid(z, x + r, y))) r -= 5;
    const old = fx.list.find(q => q.k === 'HFK' && abs(q.x - x) < 24 && abs(q.y - y) < 6 && q.max - q.life < 80);
    if (old) { old.life = max(old.life, old.max - 6); old.r = min(46, max(old.r + 2, r)); } else { const mine = fx.list.filter(q => q.k === 'HFK'); if (mine.length > 4) mine[0].life = min(mine[0].life, 14); push({ k: 'HFK', x, y, r, w, z, life: 130 + w * 30, max: 130 + w * 30 }); }
    push({ k: 'HFD', x, y, r: 10 + w * 5, w, z, life: 22 + w * 5, max: 22 + w * 5 }); if (w > 1 && !o.own) push({ k: 'HFS', x, y, r: 8 + w * 4.4, w, z, life: 13 + w * 5, max: 13 + w * 5 });
    push({ k: 'HFR', x, y, n: 2 + w * 3, w, z, dir: o.dir || 0, life: 52, max: 52 });
    HF.kick((o.dir || 0) * w * 0.9, 1.4 + w * 1.7); HF.thud(w); if (w > 2 && !o.after) push({ k: 'HFA', x: x + (o.dir || 1) * 20, y, w: 1, life: 17, max: 17 });
  };

  // ---------- when a skill lands ----------
  const _oh = G.onHit;
  G.onHit = function (atk, e, b) {
    const r = _oh.apply(this, arguments);
    try {
      const p = G.player, z = G.zone; if (!HF.on || !atk || !p || !b || !G.state || !z || !z.hit || atk.team !== 'player') return r;
      const id = G.state.hero, now = SW.frame; let w = 0;
      if (p.state === 'ult') { if (atk.heavy && now - (e._hfAt || -99) > 16) w = 2; }
      else if (atk.energy) { w = HF.OF(id, p._kpSlot || 0); if (w === 1 && !(atk.heavy || atk.down)) w = 0; if (now - (e._hfAt || -99) < (w > 2 ? 15 : 11)) return r; if (e._hfS === p._kpAt && now - (e._hfAt || -99) < 40) w = min(w, 1); }
      else if (atk.heavy && (BIG.has(id) || atk.down)) w = BIG.has(id) && atk.down ? 2 : 1;
      if (!w) return r; e._hfAt = now; e._hfS = p._kpAt;
      const x = b.x + b.w / 2, y = b.y + b.h, gy = under(z, x, y - 6, 60), dir = Math.sign(x - (atk.srcX !== undefined ? atk.srcX : p.x)) || p.face || 1;
      if (gy === null || gy - y > 34) { HF.kick(dir * w * 1.3, w * 0.9); HF.thud(w - 0.6); if (e) e._hfDrop = w; return r; }   // in the air: the floor gets it when they come down
      HF.slam(x, gy, w, { dir, own: p.state !== 'ult' && atk.energy && W.breaks && W.breaks(id, p._kpSlot || 0) });   // its own rocks are already coming up (js/wild-show.js)
    } catch (er) { HF.on = false; console.error('heft', er); }
    return r;
  };

  // ---------- bodies: thrown down hard, and heavy heroes landing ----------
  const _pu = P.update;
  P.update = function (g, z) {
    const air = !this.onGround, vy = this.vy || 0, st = this.state; const r = _pu.apply(this, arguments);
    if (!HF.on || !z || !z.hit || !G.state) return r;
    try {
      if (vy > (this._hfV || 0) && air) this._hfV = vy;
      if (this.onGround && air) {
        const v = max(this._hfV || 0, vy), hurt = st === 'hurt' || this.state === 'hurt' || st === 'down' || this.state === 'down'; this._hfV = 0;
        if (hurt && v > 3.4) { const w = min(3, (this._hfDrop || 0) + (v > 6.5 ? 2 : v > 4.8 ? 1 : 0)); this._hfDrop = 0; if (w) HF.slam(this.x, this.y, w, { dir: Math.sign(this.vx || 0) }); else push({ k: 'HFD', x: this.x, y: this.y, r: 11, w: 1, z, life: 20, max: 20 }); }
        else if (!hurt) { const id = G.state.hero; this._hfDrop = 0; if (v > 4.6 && BIG.has(id)) { push({ k: 'HFD', x: this.x, y: this.y, r: 11, w: 1, z, life: 20, max: 20 }); push({ k: 'HFR', x: this.x, y: this.y, n: 3, w: 0.5, z, dir: 0, life: 40, max: 40 }); HF.kick(0, 1.6); HF.thud(0.2); } }
      }
      // a heavy skill being gathered: grit lifts off the floor round the feet
      if (this._kpAt === SW.frame && this.state !== 'ult') { const w = HF.OF(G.state.hero, this._kpSlot || 0); if (w > 1 && this.onGround) push({ k: 'HFP', x: this.x, y: this.y, own: this, n: 3 + w * 3, w, z, life: 20, max: 20 }); }
    } catch (e) { HF.on = false; console.error('heft', e); }
    return r;
  };

  // ================= drawing =================
  // slabs and dust stand behind the fighters: they are painted just before the first of them
  function behind(ctx, cam) {
    if (behind.at === pass) return; behind.at = pass;
    for (const q of fx.list) { if (q.k !== 'HFS' && q.k !== 'HFD') continue; const X = R(q.x - cam.x), Y = R(q.y - cam.y), s = min(7, floor((1 - q.life / q.max) * 8)), F = floorOf(q.z || G.zone); if (X < -140 || X > 620) continue; if (q.k === 'HFD') S.blit(ctx, W.dust(F.dust, q.r, s, q.sd), X, Y + 1, 1, 0.8); else S.blit(ctx, W.crash(F.rock, q.r, s, q.sd), X, Y, q.sd & 1 ? 1 : -1, 1); }
  }
  const _pd = P.draw;
  P.draw = function (ctx, cam) { if (HF.on) try { behind(ctx, cam); } catch (e) { HF.on = false; console.error('heft', e); } return _pd.apply(this, arguments); };
  const _fd = fx.draw;
  fx.draw = function (ctx, cam) {
    const r = _fd.apply(this, arguments); if (!HF.on) return r;
    try {
      shadows(ctx, cam);
      for (const q of fx.list) {
        if (q.k !== 'HFK' && q.k !== 'HFR' && q.k !== 'HFP' && q.k !== 'HFA') continue;
        const X = R(q.x - cam.x), Y = R(q.y - cam.y), T0 = q.max - q.life, t = T0 / q.max, F = floorOf(q.z || G.zone); if (X < -120 || X > 600) continue;
        if (q.k === 'HFK') { const rf = SW.frame - q.f0, c = HF.crack(F, q.r, rf < 2 ? 0.5 : rf < 4 ? 0.75 : 1, q.life < 44 ? q.life / 44 : 1, q.sd); if (c) S.blit(ctx, c, X, Y, 1, 1); }
        else if (q.k === 'HFR') W.scatter(ctx, X, Y, F.bits || (F.bits = [['chip', F.rock]]), T0, 0, R(q.n), 0.5 + q.w * 0.28, q.sd, q.dir || 1);
        else if (q.k === 'HFP') { const o = q.own; for (let i = 0; i < q.n; i++) { const u = c1(t * 1.6 - h2(i, q.sd) * 0.5); if (u <= 0) continue; const x = (h2(i, q.sd + 1) * 2 - 1) * (14 + q.w * 6), dn = c1((t - 0.72) * 3.6), y = -(6 + 20 * h2(i, q.sd + 2)) * (1 - (1 - u) * (1 - u)) * (1 - dn * dn); S.blit(ctx, W.bit(['chip', F.rock], i, i * 1.1 + T0 * 0.07), (o && !o.dead ? R(o.x - cam.x) : X) + x, Y + y - 1, 1, 1); } }
        else if (q.life === 1 && !q.done) { q.done = 1; HF.slam(q.x, q.y, q.w, { after: true }); }
      }
    } catch (e) { HF.on = false; console.error('heft', e); }
    return r;
  };
  // what comes down from high up is announced by its shadow on the floor
  function shadows(ctx, cam) {
    const z = G.zone; if (!z || !z.shots || !z.hit) return; let n = 0;
    for (const s of z.shots) {
      const vy = s._kpDy || s.vy || 0, w = s.r ? s.r * 2 : s.w || 0; if (!s || s.gone || vy < 1.4 || w < 14 || typeof s.x !== 'number' || n++ > 5) continue;
      const g = under(z, s.x, s.y, 220); if (g === null || g - s.y < 14) continue; const k = c1(1 - (g - s.y) / 220), rx = R((5 + w * 0.55) * (0.4 + 0.6 * k)); ctx.save(); ctx.globalAlpha = 0.25 + 0.35 * k; ctx.fillStyle = '#04030a'; const X = R(s.x - cam.x), Y = R(g - cam.y); ctx.fillRect(X - rx, Y - 1, rx * 2, 2); ctx.fillRect(X - R(rx * 0.7), Y - 2, R(rx * 1.4), 4); ctx.restore();
    }
  }
})();
