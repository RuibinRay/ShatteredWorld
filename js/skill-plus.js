'use strict';
// Shattered Worlds — skills with weight, for all 64 heroes (the user, 2026-12-22: "improve all heros skills and melee
// fighting animations and ult"). Draw-only: no timing, hit box, damage, state or random-number change that a fight reads.
// Loaded after js/strike-plus.js, whose painter and matter it uses; it only wraps.
// Every skill keeps its own motif (the dragon, the cards, the bell ...). What all of them shared was the plumbing round
// it: the same dotted circle at the feet, the same thin line behind a shot, the same ring where it landed. Now:
//   MOTIF    the 264 skill marks of js/skillanim.js (throw, slash, burst, ground, rise, dive, dash, blink, summon, vortex;
//            count, tilt and size from the skill's own name) were hairlines; the same marks are now painted in matter
//   CAST     (the I skills, W + O and the power-ups) each hero has a way of drawing on their power (FORM below: a ring racing out over the floor, a column, a
//            halo behind the shoulders, spokes drawn in, the ground lifting, two blades of matter circling, slits in the
//            air, a crown), in their own matter, bigger for the I skills and the power-ups
//   RELEASE  a flare out of the hand when the first shot leaves it
//   DASH     a hero who darts leaves a tapered wake of their matter from where they were to where they are
//   SHOTS    every shot drags a tail of the hero's matter, as long as it is fast
//   CONTACT  a burst of matter thrown the way the skill went, with a different accent for each of the five skills
// SW.skillPlus.on = false turns it off.
(function () {
  const SW = window.SW, G = SW.game, D = SW.data, fx = SW.fx, V = SW.versus, SP = SW.strikePlus, K = SW.skillfx, P = SW.Player && SW.Player.prototype;
  if (!SP || !SP.paint || !P || !K) return;
  const KP = SW.skillPlus = { on: true };
  const { begin, stamp, SHAPE: S } = SP.paint, abs = Math.abs, R = Math.round, PI = Math.PI, h2 = SP.h2;
  const easeOut = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - (1 - t) * (1 - t) * (1 - t); };

  // ================= how each hero draws on their power =================
  const LIST = {
    floor: 'gale tarn maren nami oda coda lin slick rook hollis taro', column: 'pyra ashka aldric kestra yara vesna fumi lux',
    halo: 'tessa mika vega orin apis sora convergence itsuki2 vex', spokes: 'kael nyra sable dyna jax mako elixa isolde',
    crest: 'brakk dune tor brann thorne ume garo', twin: 'sen ryo hart ivo corvin bando kiri itsuki', slits: 'noct vesper moro isa kova hex pell', crown: 'fenn mira opal ferra zara rue tarek'
  };
  const FORM = {}; Object.keys(LIST).forEach(k => LIST[k].split(' ').forEach(id => { FORM[id] = k; }));
  KP.FORM = FORM;
  const BX = 112, BY = 128;   // the feet in the painter's buffer
  // thrown up off the floor all round them, seen in perspective: short spikes of the matter leaning outwards, no drawn circle
  const rim = (q, x, y, r, h, n, t) => { const e = easeOut(t * 1.6 + 0.2), up = Math.sin(Math.min(1, t * 1.15 + 0.22) * PI); for (let i = 0; i < n; i++) { const a = (i + h2(i, q.sd) * 0.6) / n * PI * 2, c = Math.cos(a), s = Math.sin(a), k = 0.55 + 0.75 * h2(i, q.sd + 3); S.lance(q, x + c * r * e, y + s * r * e * 0.26, -90 + c * 38, h * k * up, 3.4 * (0.7 + 0.5 * k), 1); } };
  KP.rim = rim;
  const CAST = {   // (q, z size, t age 0-1)
    floor(q, z, t) { S.hoop(q, BX, BY - 2, (14 + 34 * easeOut(t * 1.3)) * z, 5 * (1 - t * 0.6), 0.26); S.hoop(q, BX, BY - 2, (6 + 16 * easeOut(t * 1.3)) * z, 3, 0.26); },
    column(q, z, t) { const H = 78 * z * easeOut(t * 2.4 + 0.25); S.lance(q, BX, BY, -90, H, 8 * z * (1 - t * 0.5), 1); S.lance(q, BX - 13 * z, BY, -90, H * 0.55, 4 * z, 1); S.lance(q, BX + 13 * z, BY, -90, H * 0.55, 4 * z, 1); },
    halo(q, z, t) { for (const a of [0, 180]) S.arc(q, BX, BY - 18, 32 * z, a + t * 220, a + 128 + t * 220, 4 * z, 0.32, 0.55 + 0.45 * easeOut(t * 2.5), 3); rim(q, BX, BY - 1, 20 * z, 13 * z, 7, t); },
    spokes(q, z, t) { const n = 8, e = 1 - easeOut(t * 1.2); for (let i = 0; i < n; i++) { const a = i * 360 / n + 12, r = (14 + 34 * e) * z, c = Math.cos(a * PI / 180), s = Math.sin(a * PI / 180); S.lance(q, BX + c * (r + 16 * z), BY - 22 + s * (r + 16 * z), a + 180, 18 * z, 3.2 * z, 1); } },
    crest(q, z, t) { const k = easeOut(t * 2 + 0.2); S.ground(q, BX + 6, BY, 40 * z, 18 * z, k); for (let i = 0; i < 3; i++) S.lance(q, BX - 10 - i * 11 * z, BY, -90, (20 - i * 5) * z * k * (1 - t * 0.5), 4 * z, 1); },
    twin(q, z, t) { const a = t * 300; S.arc(q, BX, BY - 20, 27 * z, a, a + 150, 4.8 * z, 0.5, 1, 2.6); S.arc(q, BX, BY - 20, 27 * z, a + 180, a + 330, 4.8 * z, 0.5, 1, 2.6); },
    slits(q, z, t) { for (let i = 0; i < 4; i++) { const a = -62 + i * 38 + h2(i, q.sd) * 14, L = (30 + 22 * h2(i, q.sd + 4)) * z * easeOut(t * 3 + 0.3), c = Math.cos(a * PI / 180), s = Math.sin(a * PI / 180), ox = (h2(i, q.sd + 8) - 0.5) * 34; S.lance(q, BX + ox - c * L / 2, BY - 24 - s * L / 2, a, L, 3 * z * (1 - t * 0.6), 1); } },
    crown(q, z, t) { const k = easeOut(t * 2 + 0.2); for (let i = -2; i <= 2; i++) S.lance(q, BX + i * 9 * z, BY - (4 - abs(i)) * 2, -90 + i * 17, (44 - abs(i) * 8) * z * k, 4 * z * (1 - t * 0.4), 1); }
  };
  KP.CAST = CAST;
  // the skill marks: q.r(i) a number 0-1 of the skill's own, z its size, t its age. Chest at (BX, BY - 20), facing right
  const MARK = {
    throw(q, z, t) { S.arc(q, BX, BY - 22, 24 * z, -170 + q.r(1) * 30, 26, 5 * z, 0.86, Math.min(1, 0.5 + t * 3)); },
    slash(q, z, t) { const n = 1 + q.seed % 3; for (let i = 0; i < n; i++) { const u = t * 1.5 - i * 0.16 + 0.12; if (u <= 0) continue; const tl = (q.r(i) - 0.5) * 80, dn = (i + q.seed) % 2; q.t = Math.min(1, Math.max(0, u - 0.1)); S.arc(q, BX + 2, BY - 21, (27 + i * 8) * z, (dn ? -105 : 85) + tl * 0.6, (dn ? 70 : -80) + tl * 0.6, 5.6 * z, 0.86, Math.min(1, 0.45 + u * 2.2)); } },
    burst(q, z, t) { const n = 7 + q.seed % 4, e = easeOut(t * 1.4), r = (12 + 32 * e) * z; rim(q, BX, BY - 1, 34 * z, 17 * z, 9, t); for (let i = 0; i < n; i++) { const a = q.r(2) * 360 + i * 360 / n, c = Math.cos(a * PI / 180), n1 = Math.sin(a * PI / 180); S.lance(q, BX + c * r, BY - 21 + n1 * r * 0.86, a, (13 + q.r(i + 3) * 12) * z, 3.4 * z, 1); } },
    ground(q, z, t) { const L = Math.min(100, 74 * z), n = 3 + q.seed % 3; S.ground(q, BX + 8, BY, L, (11 + q.r(4) * 8) * z, easeOut(t * 1.6 + 0.15)); for (let i = 0; i < n; i++) { const at = (i + 1) / (n + 1), u = t * 1.7 - at * 0.8 + 0.1; if (u <= 0 || u > 1.1) continue; S.lance(q, BX + 8 + L * at, BY, -90 + (q.r(i) - 0.3) * 36, (18 + q.r(i + 20) * 20) * z * Math.sin(Math.min(1, u + 0.15) * PI * 0.8), 4 * z, 1); } },
    rise(q, z, t) { const n = 3 + q.seed % 3; for (let i = 0; i < n; i++) { const u = t * (1 + q.r(i) * 0.5), ox = (i - (n - 1) / 2) * 11 * z; S.lance(q, BX + ox, BY - 46 * u * z, -90, (24 + q.r(i + 5) * 22) * z, 4 * z * (1 - t * 0.5), 1); } S.hoop(q, BX, BY - 2, 24 * z * easeOut(t * 1.5 + 0.15), 4 * (1 - t) + 1, 0.26); },
    dive(q, z, t) { const tx = BX + 44 * (q.seed % 2 ? 1 : 0.4), n = 3 + q.seed % 3; for (let i = 0; i < n; i++) { const u = Math.min(1, t * (1.2 + q.r(i) * 0.6) + 0.15), ox = (q.r(i + 7) - 0.5) * 46 * z, L = 30 * z, y = BY - 110 + 110 * u; S.lance(q, tx + ox - 9, y - L, 73, L, 3.8 * z, 1); } S.hoop(q, tx, BY - 2, (32 - 22 * easeOut(t)) * z, 3.4, 0.26); },
    dash(q, z, t) { const n = 3 + q.seed % 3; for (let i = 0; i < n; i++) { const L = (34 + q.r(i) * 34) * z * (1 - t * 0.5), y = BY - 6 - (i + 0.5) * 34 / n; S.lance(q, BX - 6 - 20 * t - L, y, 0, L, 3.6 * z, 1); } S.arc(q, BX - 4, BY - 21, 24 * z, -62, 62, 4.4 * z * (1 - t), 1, 1, 9); },
    blink(q, z, t) { const H = 46 * z * Math.sin(Math.min(1, t * 1.3 + 0.35) * PI), w = 7 * z * (1 - t); S.lance(q, BX, BY - 20, -90, H, w, 1); S.lance(q, BX, BY - 20, 90, Math.min(H, 24), w, 1); const n = 4 + q.seed % 3; for (let i = 0; i < n; i++) { const a = q.r(i) * 360, r = (10 + 26 * easeOut(t)) * z; S.lance(q, BX + Math.cos(a) * r, BY - 20 + Math.sin(a) * r, i % 2 ? 0 : 90, 9 * z, 2, 1); } },
    summon(q, z, t) { const cx = BX + 26, cy = BY - 24, r = 19 * z * easeOut(t * 1.8 + 0.2), n = 3 + q.seed % 4, turn = t * 200 * (q.seed % 2 ? 1 : -1); rim(q, cx, BY - 1, 20 * z, 15 * z, 6, t); for (let i = 0; i < n; i++) { const a = (turn + i * 360 / n) * PI / 180, b = (turn + (i + 1) * 360 / n) * PI / 180, x0 = cx + Math.cos(a) * r * 0.75, y0 = cy + Math.sin(a) * r * 0.75, x1 = cx + Math.cos(b) * r * 0.75, y1 = cy + Math.sin(b) * r * 0.75; S.lance(q, x0, y0, Math.atan2(y1 - y0, x1 - x0) * 180 / PI, Math.hypot(x1 - x0, y1 - y0), 2.2, 1); } },
    vortex(q, z, t) { const n = 2 + q.seed % 3, sp = (q.seed % 2 ? 1 : -1), k = 1 - t * 0.45; for (let i = 0; i < n; i++) { const a = t * 420 * sp + i * 360 / n; S.arc(q, BX + 14, BY - 22, 30 * z * k, a, a + 105 * sp, 4.6 * z, 0.72, 1, 2.4); S.arc(q, BX + 14, BY - 22, 16 * z * k, a + 60, a + 60 + 130 * sp, 3.4 * z, 0.72, 1, 2.6); } }
  };
  KP.MARK = MARK;
  const rnd = (seed, i) => { let x = Math.imul(seed ^ Math.imul(i + 1, 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  ['useSkill', 'useSpecial', 'useAwaken'].forEach(fn => {
    const f = P[fn]; if (typeof f !== 'function') return;
    P[fn] = function () {
      const r = f.apply(this, arguments); if (!KP.on) return r;
      const id = this.G && this.G.state && this.G.state.hero;
      for (let i = fx.list.length - 1, n = 0; i >= 0 && n < 40; i--, n++) { const q = fx.list[i]; if (q.k !== 'SA' || q.p !== this || q.life !== q.max || !MARK[q.m]) continue; const m = q.m; q.m = '_kp'; push({ k: 'KPM', m, id, n: this._kpSlot || 0, own: this, x: this.x, y: this.y, face: q.face || 1, L: lookOf(id, q.seed % 5), seed: q.seed, sz: 0.62 + (q.sz - 1) * 0.55 + 0.3, sd: q.seed % 991, still: m === 'ground' || m === 'summon' || m === 'dive' || m === 'blink', life: Math.round(q.max * 0.8), max: Math.round(q.max * 0.8) }); }
      return r;
    };
  });
  const lookOf = (id, slot) => (SW.skillShow ? SW.skillShow.lookOf : SP.lookOf)(id, slot);
  const SLOTN = { u: 0, su: 1, i: 2, si: 3, wo: 4 };
  function push(o) { fx.list.push(Object.assign({ vx: 0, vy: 0, g: 0 }, o)); }

  // ================= watch each fighter: which skill started, the dash, the shots =================
  function slotOf(p) {   // the cooldown that has just been started names the skill
    const cd = p.cd || {}, was = p._kpCd || (p._kpCd = {}); let hit = null;
    for (const s in cd) { const v = cd[s] || 0; if (typeof v === 'number') { if (v > (was[s] || 0) + 1) hit = s; was[s] = v; } }
    return hit;
  }
  function circle(p) {
    for (let i = fx.list.length - 1, m = 0; i >= 0 && m < 60; i--, m++) { const q = fx.list[i]; if (q.k === 'SKC' && q.life >= q.max - 1 && abs(q.x - p.x) < 8 && q.lvl !== 9) fx.list.splice(i, 1); }   // the shared circle
  }
  function castFx(p, id, n, z) {
    circle(p);
    push({ k: 'KPC', x: p.x, y: p.y, face: p.face || 1, own: p, id, n, L: lookOf(id, n), f: FORM[id] || 'floor', z, sd: (SW.frame * 7) % 991, life: 16 + R(z * 4), max: 16 + R(z * 4) });
  }
  const _pu = P.update;
  P.update = function (g, z) {
    const e0 = g && g.state ? g.state.energy : 0, m0 = this.modeT || 0, a0 = this.awakeT || 0, x0 = this.x, y0 = this.y, s0 = this.state;
    const shots = z && z.shots, n0 = shots ? shots.length : 0;
    const r = _pu.apply(this, arguments);
    if (!KP.on || !g || !g.state || this.dead) return r;
    try {
      const id = g.state.hero, s = slotOf(this), spent = e0 - g.state.energy;
      if (this.state === 'ult') { this._kpDash = 0; return r; }
      if (s !== null && s !== 'dash' && (spent > 0.5 || this.state === 'cast' || this.state === 'rush' || this.state === 'wave')) {
        const n = SLOTN[s] !== undefined ? SLOTN[s] : 4, big = n >= 2; this._kpSlot = n; this._kpAt = SW.frame; this._skBig = big; this._kpFlare = 0;
        circle(this); if (big) castFx(this, id, n, [0, 0, 0.8, 1.02, 0.95][n]);
      } else if ((m0 <= 0 && this.modeT > 0) || (a0 <= 0 && this.awakeT > 0)) castFx(this, id, 4, a0 <= 0 && this.awakeT > 0 ? 1.4 : 1.15);
      // a dart: more ground covered in a frame than a run or a step ever covers
      const dx = this.x - x0, dy = this.y - y0, d = Math.hypot(dx, dy), act = SW.frame - (this._kpAt || -99) < 70 && s0 !== 'hurt' && this.state !== 'hurt';
      if (act && d > 5.5) push({ k: 'KPW', x: this.x, y: this.y - 20, L: lookOf(id, this._kpSlot), a: Math.atan2(dy, dx), len: Math.min(110, 16 + d * (d > 24 ? 1 : 3.2)), w: d > 24 ? 11 : 8, sd: SW.frame % 991, life: 9, max: 9 });
      if (shots && shots.length > n0) for (let i = n0; i < shots.length; i++) {
        const q = shots[i]; if (!q || q._kpL) continue; q._kpL = lookOf(id, this._kpSlot || 0);
        if (act && !this._kpFlare && typeof q.x === 'number' && abs(q.x - this.x) < 34 && abs(q.y - this.y + 20) < 26 && (abs(q.vx || 0) > 1.5)) { this._kpFlare = 1; push({ k: 'KPF', x: this.x + (this.face || 1) * 12, y: q.y, face: this.face || 1, L: q._kpL, sd: SW.frame % 991, z: this._skBig ? 1.2 : 0.9, life: 9, max: 9 }); }
      }
    } catch (e) { console.error('skill-plus', e); KP.on = false; }
    return r;
  };

  // ================= the tail behind a shot =================
  let tails = 0, tailFrame = -1;
  function tail(ctx, cam, s, L) {
    if (tailFrame !== SW.frame) { tailFrame = SW.frame; tails = 0; }
    const dx = s.x - (s._kpX === undefined ? s.x : s._kpX), dy = s.y - (s._kpY === undefined ? s.y : s._kpY);
    if (s._kpF !== SW.frame) { if (s._kpF !== undefined && G.hitstop <= 0) { s._kpDx = dx; s._kpDy = dy; } s._kpX = s.x; s._kpY = s.y; s._kpF = SW.frame; }
    const vx = s._kpDx || 0, vy = s._kpDy || 0, sp = Math.hypot(vx, vy); if (sp < 2.2 || sp > 40 || tails++ > 9) return;
    const a = Math.atan2(vy, vx), len = Math.min(58, 10 + sp * 5.5), w = Math.max(3, Math.min(8, ((s.r ? s.r * 2 : s.h) || 8) * 0.55)), c = Math.cos(a), n = Math.sin(a), q = { m: L.m, t: 0.22 + 0.1 * ((SW.frame >> 1) % 3), sd: (SW.frame >> 1) % 37 };
    begin(); S.lance(q, 110 - c * len, 88 - n * len, a * 180 / PI, len * 1.12, w, 1); stamp(ctx, L.pal, R(s.x - cam.x), R(s.y - cam.y), 110, 88, false, true, 0.9);
  }
  const Z = SW.Zone && SW.Zone.prototype;
  if (Z && Z.draw) {
    const _zd = Z.draw;
    Z.draw = function () {
      if (KP.on && this.shots) for (const s of this.shots) if (s && s._kpL && !s._kpW && typeof s.draw === 'function') { s._kpW = 1; const d = s.draw; s.draw = function (ctx, cam) { if (KP.on && !this.gone) { try { tail(ctx, cam, this, this._kpL); } catch (e) { KP.on = false; console.error(e); } } return d.apply(this, arguments); }; }
      return _zd.apply(this, arguments);
    };
  }

  // ================= contact =================
  const _oh = G.onHit;
  G.onHit = function (atk, e, b) {
    const r = _oh.apply(this, arguments);
    try {
      const p = G.player; if (!KP.on || !atk || atk.team !== 'player' || !atk.energy || !p || !b || !e || !G.state) return r;
      const now = SW.frame, ult = p.state === 'ult'; if (e._kpHit !== undefined && now - e._kpHit < (ult ? 7 : 4)) return r; e._kpHit = now;
      const slot = ult ? -1 : p._kpSlot || 0, x = b.x + b.w / 2, y = b.y + b.h / 2, src = atk.srcX !== undefined ? atk.srcX : p.x, big = !!(atk.heavy || atk.launch || atk.down);
      push({ k: 'KPH', x, y, gy: b.y + b.h, face: Math.sign(x - src) || p.face || 1, L: lookOf(G.state.hero, slot < 0 ? now >> 3 : slot), slot, big, sd: now % 991, life: big ? 15 : 11, max: big ? 15 : 11 });
    } catch (er) { console.error('skill-plus', er); }
    return r;
  };

  // ================= drawing =================
  const _fd = fx.draw;
  fx.draw = function (ctx, cam) {
    const r = _fd.apply(this, arguments);
    if (!KP.on) return r;
    for (const q of fx.list) {
      if (q.k !== 'KPC' && q.k !== 'KPW' && q.k !== 'KPF' && q.k !== 'KPH' && q.k !== 'KPM') continue;
      const t = 1 - q.life / q.max, m = { m: q.L.m, t, sd: q.sd }, X = R(q.x - cam.x), Y = R(q.y - cam.y), al = t > 0.75 ? 1 - (t - 0.75) * 2.4 : 1;
      if (q.k === 'KPH' && q.slot >= 0 && SW.skillShow && SW.skillShow.on) continue;   // js/skill-show.js lands the hero's own emblem instead
      begin();
      if ((q.k === 'KPC' || q.k === 'KPM') && SW.wild && q.own && G.state && SW.wild.is(q.id)) { SW.wild.cast(ctx, q.id, q.n || 0, X, Y, q.face < 0 ? -1 : 1, t, q.k === 'KPC' ? q.z : Math.min(1.1, q.sz * 0.8), q.sd); continue; }   // js/wild-show.js: dust, fur and feathers off the floor, no ring
      if (q.k === 'KPC') { const o = q.own, on = o && !o.dead && abs(o.x - q.x) < 30; CAST[q.f](m, q.z, t); stamp(ctx, q.L.pal, on ? R(o.x - cam.x) : X, on ? R(o.y - cam.y) : Y, BX, BY, q.face < 0, true, al * 0.92); }
      else if (q.k === 'KPM') { const o = q.own; if (!q.still && o && !o.dead) { q.x = o.x; q.y = o.y; } m.seed = q.seed; m.r = i => rnd(q.seed, i); MARK[q.m](m, q.sz, t); stamp(ctx, q.L.pal, R(q.x - cam.x), R(q.y - cam.y), BX, BY, q.face < 0, true, al * 0.95); }
      else if (q.k === 'KPW') { m.t = t * 0.9; const c = Math.cos(q.a), n = Math.sin(q.a), l = q.len, k = Math.min(1, 100 / l); S.lance(m, 112 - c * l * k, 88 - n * l * k * 0.75, q.a * 180 / PI, l * k, q.w * (1 - t * 0.5), 1); stamp(ctx, q.L.pal, X, Y, 112, 88, false, true, al); }
      else if (q.k === 'KPF') { S.cone(m, 90, 88, 26 * q.z, 40, 0.6 + 0.4 * easeOut(t * 3)); stamp(ctx, q.L.pal, X, Y, 90, 88, q.face < 0, true, al); }
      else {
        const e = easeOut(t * 1.5), n = q.big ? 3 : 1.4, g = 88 + Math.min(50, R(q.gy - q.y));
        S.burst(m, 100, 88, 9 + n * 3.4, 7 + (q.slot > 0 ? q.slot : 0), 0.7, 0.85 + 0.35 * easeOut(t * 3));
        if (q.slot === 0) S.lance(m, 100, 88, 0, 30 + 26 * e, 4 * (1 - t) + 1, 1);                                         // U: driven on through
        else if (q.slot === 1) { S.lance(m, 100 - 34 * e, 88 - 26 * e, 38, 88 * e + 6, 3.6 * (1 - t) + 0.8, 1); }        // S + U: a slit
        else if (q.slot === 2) S.hoop(m, 106 + 14 * e, 88, (5 + 9 * e), 3.4 * (1 - t) + 1, 2.4);                          // I: a wall of air
        else if (q.slot === 3) for (let i = -1; i <= 1; i++) S.lance(m, 100 + i * 13, g, -90 + i * 12, (q.big ? 58 : 38) * easeOut(t * 2.4 + 0.2) * (i ? 0.7 : 1), 5.5 * (1 - t * 0.5), 1);   // S + I: up out of the ground
        else if (q.slot === 4) S.hoop(m, 100, g - 2, 10 + 40 * e, 4.6 * (1 - t) + 1, 0.25);                               // the fifth: along the floor
        stamp(ctx, q.L.pal, X, Y, 100, 88, q.face < 0, true, al);
      }
    }
    return r;
  };
})();
