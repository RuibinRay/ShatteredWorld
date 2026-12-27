'use strict';
// Shattered Worlds — what kind of skill it is, and what happens when two of them meet (Versus only). 2026-12-26, the user:
// "maybe change some of their skills to like grab. Like even if they block, they can grab and drag them forwards, or grab and
// throw them, or grab and throw them up, down, aside, or grab and then spit fire and then just knock them back", "some have
// like dodging or counter, and some just have like long range, and some have like short range but like high damage, and some
// that are overpowered can have like all of it", "the rock, paper, scissors style. It's only skills, not for heroes".
//
// Every skill is one of four kinds:   G grab   C counter or dodge   R long range   P short range, high damage
//   GRAB beats COUNTER    a grab takes hold straight through a guard, a perfect guard, a brace or a dodge
//   COUNTER beats RANGE   a shot that finds someone in the middle of a counter skill goes back to whoever fired it
//   RANGE beats POWER     a shot that lands on someone winding up a power skill breaks it off
//   POWER beats GRAB      someone in the middle of a power skill is too heavy to hold: the grabber is thrown off
// It is the two skills that count when they meet, never who uses them: nobody has an edge over anybody. The heroes who stand
// above it (Itsuki, Second Itsuki, the Convergence: '*') ignore it both ways. A copied skill (Rue) is what it copies.
// A grab keeps its skill's timing, reach and damage; what changes is that it cannot be blocked, and that whoever it touches is
// held and thrown in that hero's own way (the drawing is in js/grab-show.js). Jumping over it or being somewhere else works.
// Loaded after everything that wraps the fighters. SW.clash.on = false turns it all off.
(function () {
  const SW = window.SW, G = SW.game, V = SW.versus, fx = SW.fx, D = SW.data, P = SW.Player && SW.Player.prototype, Z = SW.Zone && SW.Zone.prototype;
  if (!P || !V || !Z) return;
  const PI = Math.PI, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, sin = Math.sin, cos = Math.cos, sign = v => (v < 0 ? -1 : 1), c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), ease = u => u * u * (3 - 2 * u);
  const CL = SW.clash = { on: true, wheel: true, GAP: 80, BONUS: 1.2, SPLIT: [0.24, 0.34, 0.42] };   // SPLIT: how a grab's damage is shared by the catch, the hold and the throw

  // ================= the kind of every skill: U, S+U, I, S+I, W+O =================
  const KIND = CL.KIND = {
    kael: 'RRPPR', nyra: 'PPRPP', fenn: 'RPRPG', isolde: 'RPRRG', brakk: 'RPGPR', pyra: 'RPRPG', gale: 'RPRPR', ashka: 'RPRPP', dyna: 'RRRPR', vesper: 'RCPRG',
    orin: 'RGRPR', mira: 'RCRRC', noct: 'RCRPC', bando: 'RGPGP', aldric: 'PCPPR', sen: 'PPRPP', vega: 'RPRGR', tessa: 'RCCPR', jax: 'RRRRR', ferra: 'RCPGR',
    kiri: 'RCRPR', tarn: 'PPPPP', maren: 'RRGGR', yara: 'RCRRR', brann: 'PCPGG', rook: 'RCRGP', sable: 'RCPRR', dune: 'PGRRG', moro: 'RCGRP', pell: 'PRGRG', hollis: 'RRPRG',
    kestra: 'RCRPR', ivo: 'PPPPP', nami: 'RCGGP', lin: 'RCPPR', corvin: 'RCRRR', thorne: 'RGRPP', ume: 'RGRGR', tarek: 'RGPRG', isa: 'RPRRR', garo: 'RCRPR', mika: 'RCPPR', oda: 'RGPPR',
    vex: 'RGPRC', zara: 'RCRRR', coda: 'PCPPG', vesna: 'RCPRR', apis: 'RRRRG', hex: 'RCRRC', lux: 'RRRRC', fumi: 'PCPPC', slick: 'RCGRP', kova: 'PGCGR', hart: 'PCPGR',
    elixa: 'RRPRR', tor: 'RPPCC', opal: 'RCPGR', taro: 'PGPGP', rue: 'XCRXC', mako: 'RCRGC', sora: 'PCRPC', ryo: 'RCGRC', convergence: '*****', itsuki: '*****', itsuki2: '*****'
  };
  const SLOTN = CL.SLOTN = { u: 0, su: 1, i: 2, si: 3, wo: 4 };
  CL.kindOf = (id, n) => (KIND[id] || '-----')[n] || '-';

  // ================= the throws =================
  // path: where the one held is, from the grabber's feet, x forward, y up, by frame (eased between). carry: the grabber runs
  // forward with them, px over [from, to]. tick: frames on which it bites, squeezes, burns (share of the damage each). len: the
  // frame of release. go: the throw itself [forward, up]. dmg: what the whole grab deals (before the Versus tables).
  // own: the skill already has a hold and a throw of its own, it only needs to be known as a grab.
  const T = CL.THROW = {
    brakk2: { look: 'dragon', len: 44, path: [[8, 46, 0], [18, 54, 40], [44, 54, 38]], tick: [18, 26, 31, 36], go: [7.2, 3.2], dmg: 72 },            // jaws lift them, stone fire, blown back
    pyra4: { look: 'serpent', len: 40, path: [[8, 40, 4], [20, 26, 46], [32, -6, 58], [40, -30, 30]], tick: [12, 19, 26, 32], go: [-6.4, 1], dmg: 16 },   // coils, burns, flung over behind
    hollis4: { look: 'greatserpent', len: 36, path: [[7, 34, 10], [17, 22, 52], [27, -14, 50], [36, -40, 8]], tick: [7, 17], go: [-6, 2.4], dmg: 13 },   // the old serpent swings them aside
    fenn4: { look: 'wolves', len: 34, carry: [96, 6, 32], path: [[6, 26, 0], [34, 26, 0]], tick: [10, 17, 24], go: [5.4, 3.4], dmg: 24 },                  // the pack drags them forwards
    isolde4: { look: 'falcon', len: 40, path: [[8, 34, 6], [24, 40, 78], [32, 44, 84], [40, 46, 0]], tick: [10], go: [1.6, 4.6], slam: 2, dmg: 28 },       // up in the talons, dropped
    brann3: { look: 'bear', len: 42, path: [[6, 20, 10], [30, 20, 16], [36, 18, 40], [42, 24, 0]], tick: [12, 20, 28], go: [2.4, 4.4], slam: 3, dmg: 40 },   // three squeezes, down
    brann4: { look: 'bearrun', len: 34, carry: [104, 5, 30], path: [[6, 30, 4], [34, 30, 6]], tick: [10, 18, 25], go: [6.8, 4], dmg: 24 },               // dragged by the jaws
    nami2: { look: 'shark', len: 34, carry: [100, 5, 30], path: [[6, 34, 8], [26, 34, 8], [34, 40, 26]], tick: [9, 16, 23], go: [4.4, 4.2], dmg: 25 },      // the shark drags them forwards
    nami3: { look: 'bubble', len: 40, path: [[10, 0, 14], [30, 4, 52], [40, 4, 56]], rel: 1, tick: [14, 24], go: [0.8, 7.2], dmg: 41 },                    // up in the water, burst
    maren2: { look: 'undertow', len: 32, path: [[8, 30, 2], [18, 6, 10], [32, -34, 4]], tick: [10, 20], go: [-6.6, 2.6], dmg: 31 },                      // the wave takes them past and out behind
    maren3: { look: 'bubble', len: 40, path: [[10, 0, 14], [30, 4, 50], [40, 4, 54]], rel: 1, tick: [16, 28], go: [2, 7], dmg: 40 },
    kova1: { look: 'eagle', len: 38, path: [[7, 10, 12], [22, 16, 82], [30, 20, 88], [38, 24, 0]], tick: [9], go: [1.8, 4.4], slam: 2, dmg: 12 },          // the eagle takes them up and lets go
    kova3: { look: 'threebeasts', len: 60, carry: [84, 4, 22], path: [[5, 34, 2], [22, 34, 2], [38, 40, 78], [48, 40, 80], [58, 40, 0]], tick: [8, 15, 26], go: [3, 4.6], slam: 3, dmg: 23 },   // tiger drags, eagle lifts, tortoise lands on them
    tarek1: { look: 'chain', len: 36, path: 'swing', r: 42, turns: 1.5, tick: [12, 22], go: [7.4, 3], dmg: 14 },                                            // swung round on the chain
    tarek4: { look: 'chain', len: 40, path: [[6, 24, 0], [14, 16, 52], [20, -34, 0], [28, 0, 58], [40, 36, 0]], tick: [20], go: [1.4, 4.2], slam: 3, dmg: 22 },   // slammed on one side, then the other
    bando1: { look: 'arm', len: 30, path: [[7, 26, 14], [16, 4, 46], [24, -26, 30], [30, -36, 2]], tick: [8], go: [-6, 2.8], slam: 1, dmg: 34 },           // over his head
    bando3: { look: 'arm', len: 30, path: [[10, 20, 0], [22, 14, 0], [30, 18, 4]], tick: [10], go: [9, 2.6], dmg: 62 },                                 // reeled in, punched away
    moro2: { look: 'hands', len: 40, path: [[10, 0, 0], [24, 0, -22], [34, 0, -26], [40, 0, 0]], rel: 1, sink: 1, tick: [10, 17, 24, 31], go: [0.6, 7.6], dmg: 33 },   // pulled under, thrown out
    vesper4: { look: 'shadebind', len: 34, path: [[8, 0, 26], [22, 0, 30], [30, 0, 0], [34, 0, 0]], rel: 1, tick: [12, 20], go: [1, 3.8], slam: 2, dmg: 15 },   // hung on shadow, dashed down
    pell2: { look: 'maiden', len: 38, path: [[6, 0, 2], [30, 0, 2], [38, 6, 8]], rel: 1, tick: [10, 17, 24], go: [7.4, 3.2], dmg: 37 },                     // shut in the puppet, kicked out
    pell4: { look: 'strings', len: 42, path: [[10, 30, 44], [18, 24, 58], [28, 38, 58], [36, 32, 62], [42, 34, 0]], tick: [12, 20, 28], go: [1.4, 4], slam: 2, dmg: 19 },   // hung up like a puppet, cut down
    ume1: { look: 'vine', len: 34, path: [[7, 0, 22], [17, 4, 66], [25, 10, 70], [34, 26, 0]], rel: 1, tick: [9], go: [1.8, 4.4], slam: 2, dmg: 14 },        // up on the vine, whipped down
    ume3: { look: 'flytrap', len: 42, path: [[8, 0, 10], [34, 0, 12], [42, 4, 22]], rel: 1, tick: [10, 18, 26], go: [7.4, 4.8], dmg: 26 },                   // chewed and spat out
    dune1: { look: 'sandhand', len: 34, path: [[8, 0, 20], [22, 0, 30], [34, 10, 34]], rel: 1, tick: [12, 20], go: [8, 2.8], dmg: 15 },                       // squeezed, hurled
    dune4: { look: 'sandmaw', len: 38, path: [[8, 0, 0], [24, 0, -26], [32, 0, -26], [38, 0, 0]], rel: 1, sink: 1, tick: [12, 20, 27], go: [1, 7.8], dmg: 26 },   // swallowed by the floor, spat up
    slick2: { look: 'gulp', len: 38, carry: [70, 6, 30], path: [[6, 0, 6], [38, 0, 8]], tick: [11, 18, 25], go: [7.6, 4.2], dmg: 20 },                    // carried along inside, spat out
    vega3: { look: 'gravity', len: 42, path: [[12, 0, 40], [28, 0, 86], [34, 0, 88], [42, 0, 0]], rel: 1, tick: [14], go: [0.8, 4], slam: 3, dmg: 64 },      // falls into the sky, then the floor
    ferra3: { look: 'press', len: 34, path: [[8, 0, 10], [28, 0, 12], [34, 0, 16]], rel: 1, tick: [10, 17, 24], go: [7, 3.4], dmg: 60 },                  // squeezed in scrap, thrown away
    rook3: { look: 'clones', len: 40, path: 'spin', r: 20, turns: 2.5, lift: 30, tick: [12, 22], go: [0.8, 8], dmg: 49 },                                   // two of him spin them and let go upwards
    hart3: { look: 'spear', len: 32, carry: [100, 3, 28], path: [[5, 46, 6], [32, 46, 8]], tick: [8, 15, 22], go: [5.4, 3.4], dmg: 46 },                     // carried on the spear
    oda1: { look: 'bell', len: 36, path: [[5, 0, 0], [30, 0, 0], [36, 4, 6]], rel: 1, tick: [12, 22], go: [6.6, 4.4], dmg: 20 },                          // under the bell, rung twice, kicked out
    mako3: { look: 'claw', len: 40, path: [[7, 16, 12], [24, 16, 80], [30, 16, 82], [40, 16, 0]], ride: 1, tick: [12, 20], go: [2, 4.8], slam: 3, dmg: 23 },     // up on the jets, down with the suit
    orin1: { look: 'doors', len: 36, path: 'doors', tick: [8], go: [1.6, 4.4], slam: 2, dmg: 20 },                                                          // in at one door, out of another in the sky
    vex1: { look: 'magnet', len: 30, path: [[10, 16, 2], [22, 14, 4], [30, 16, 4]], tick: [11, 18], go: [9.2, 3], dmg: 14 },                              // pulled to the fists, then the poles flip
    thorne1: { look: 'spine', len: 34, path: [[7, 30, 16], [17, 8, 58], [26, -24, 34], [34, -38, 0]], tick: [9], go: [-3.4, 4], slam: 2, dmg: 18 },           // hauled over on the spine
    opal3: { look: 'crystal', len: 38, path: [[8, 0, 8], [28, 0, 40], [38, 0, 44]], rel: 1, tick: [12, 24], go: [6.2, 4.6], dmg: 27 },                        // locked in crystal, shattered
    coda4: { look: 'ribbon', len: 40, path: 'swing', r: 38, turns: 2, lift: 16, tick: [12, 20, 28], go: [-7, 3.4], dmg: 17 },                             // spun in the ribbons, let go aside
    apis4: { look: 'swarm', len: 40, path: [[10, 0, 24], [26, 6, 76], [32, 8, 78], [40, 10, 0]], rel: 1, tick: [8, 14, 20, 26], go: [1.4, 4], slam: 1, dmg: 34 },   // the swarm lifts them and lets go
    ryo2: { look: 'taiji', len: 32, path: [[10, 16, 6], [18, 0, 34], [26, -20, 22], [32, -28, 2]], tick: [10], go: [-6.8, 2.6], dmg: 16 },                   // drawn in, turned over, laid aside
    // the ones above the wheel have a grab too ("some that are overpowered can have like all of it"); Itsuki's is his own S+U
    convergence4: { look: 'rift', len: 40, path: [[10, 0, 20], [30, 0, 24], [40, 0, 24]], rel: 1, tick: [13, 20, 27], go: [7.6, 4.2], dmg: 30 },            // taken into the rift, thrown out by its collapse
    itsuki21: { look: 'twister', len: 40, path: 'spin', r: 9, turns: 3.5, lift: 72, tick: [8, 15, 22, 29], go: [3, 7.8], dmg: 44 },                       // spun up inside the burning twister
    taro1: { own: 1 }, taro3: { own: 1 }
  };
  CL.throwOf = (id, n) => T[id + n] || null;

  // ================= which skill is a fighter in the middle of =================
  const FREE = { idle: 1, run: 1, jump: 1, fall: 1, guard: 1, charge: 1, climb: 1, dash: 1 };
  const vsOn = g => CL.on && (g || G).scene === 'vs' && V.mode !== 'duel' && V.f && V.f.length === 2 && V.f[0].p && V.f[1].p;   // (story duels keep their own numbers)
  const fOf = p => (V.f ? V.f.find(f => f.p === p) : null);
  // sk: { n, kind, id, t0 (the fighter's own clock), landed, dead (its hits no longer count) }; every shot it throws carries it
  function begin(f, n) {
    let kind = CL.kindOf(f.hero, n), id = f.hero, m = n; const o = V.f[1 - f.i];
    if (kind === 'X') { const s = o && o.sk; kind = s && s.kind !== '*' ? s.kind : 'R'; if (s) { id = s.id; m = s.n; } }
    f.sk = { n, kind, t0: f.p.t || 0, id, m, f };
  }
  const slotOf = f => { const cd = f.p.cd || {}, was = f.clCd || (f.clCd = {}); let hit = null; for (const s in was) if (!cd[s]) was[s] = 0; for (const s in cd) { const v = cd[s] || 0; if (typeof v === 'number') { if (v > (was[s] || 0) + 1) hit = s; was[s] = v; } } return hit; };
  const age = f => (f.sk ? (f.p.t || 0) - f.sk.t0 : 999);
  const started = f => { const s = slotOf(f); if (s !== null && SLOTN[s] !== undefined && f.p.state !== 'ult') begin(f, SLOTN[s]); };
  // is it still going on: for a counter, while it can still answer; for the rest, until the hero can move again
  CL.live = (f, kind) => {
    const s = f.sk, p = f.p; if (!s || (kind && s.kind !== kind) || s.dead || p.dead || (p.state === 'hurt' && !(p.riposteT > 0))) return false; const t = age(f);
    if (s.kind === 'C') return t <= 12 || (t <= 70 && (p.riposteT > 0 || p.iframes > 0 || p.phaseT > 0 || !FREE[p.state]));
    return t <= 6 || (t <= 60 && !FREE[p.state] && p.state !== 'attack' && p.state !== 'airatk');
  };
  CL.HERO = { itsuki: 1, itsuki2: 1, convergence: 1 };   // above the wheel
  let cur = null;   // the shot whose update is running: a hit made in it belongs to the skill that threw it
  // every shot in a fighter's list is watched from the moment it appears: it carries the skill that threw it, or none (what a
  // hero's trait or stance sends out on its own long after the last skill belongs to no skill)
  function tag(z, f, from, s0) {
    for (let i = from; i < z.shots.length; i++) {
      const s = z.shots[i]; if (!s || s._cl) continue; s._cl = 1; if (s.isPuppet) s._sk = null; if (s._sk === undefined) s._sk = s0 !== undefined ? s0 : f.sk && age(f) <= 90 ? f.sk : null;
      if (typeof s.update !== 'function' || s.isHold || s.isBack) continue; const u = s.update, me = s, d = s.draw;
      s.update = function () { const keep = cur; cur = me; const L = G.zone && G.zone.shots, n = L ? L.length : 0; try { return u.apply(this, arguments); } finally { cur = keep; if (L && L.length > n) tag({ shots: L }, f, n, me._sk); } };
      if (typeof d === 'function') s.draw = function () { if (me._sk && me._sk.hide) return; return d.apply(this, arguments); };
    }
  }

  const _pu = P.update;
  P.update = function (g, z) {
    const f = vsOn(g) ? fOf(this) : null; if (!f) return _pu.apply(this, arguments);
    if (f.clP !== this) { f.clP = this; f.sk = null; f.heldBy = null; f.clCd = Object.assign({}, this.cd); f.thrownT = undefined; }   // a new round
    if (f.heldBy) hang(f);
    if (f.bot && V.phase === 'fight' && !f.heldBy) CL.think && CL.think(f, V.f[1 - f.i]);
    const r = _pu.apply(this, arguments);
    started(f); if (z && z.shots) tag(z, f, 0);
    if (f.heldBy) hang(f);
    return r;
  };

  // ================= HOLD: what a grab does with whoever it caught =================
  const EDGE = 16;
  const fit = (z, q, x, y) => { x = max(EDGE, min(z.pw - EDGE, x)); if (z.hit(x - q.w / 2, y - q.h, q.w, q.h - 1)) { for (let i = 0; i < 28; i++) { if (!z.hit(x - q.w / 2, y - i - q.h, q.w, q.h - 1)) return [x, y - i]; } return [q.x, q.y]; } return [x, y]; };
  function hang(f) { const h = f.heldBy; if (!h || h.gone || h.v !== f) { f.heldBy = null; return; } const q = f.p; q.x = h.qx; q.y = h.qy; q.vx = 0; q.vy = 0; if (q.state !== 'hurt') q.enter('hurt'); q.hurtLen = max(q.hurtLen || 0, 40); q.st = min(q.st, 3); q.atk = null; q.castFn = null; f.stunT = max(f.stunT || 0, 2); }
  class Hold {
    constructor(a, v, sk, k) {
      const d = T[sk.id + sk.m], p = a.p, q = v.p; Object.assign(this, { a, v, sk, d, t: 0, grab: true, held: 1, isHold: true, dir: q.x === p.x ? p.face : sign(q.x - p.x), k: k || 1, x: q.x, y: q.y, qx: q.x, qy: q.y, sx: q.x, sy: q.y, ax: p.x, ay: p.y, seed: (SW.frame * 7) % 997 });
      this.floor = p.y; this.fx0 = q.x; const z = V.zone; for (let i = 0; i < 90 && !z.hit(q.x - 2, q.y + i, 4, 2, true); i += 2) this.fy = q.y + i + 2; this.fy = this.fy || q.y;
      this.x0 = (q.x - p.x) * this.dir; this.y0 = p.y - q.y; this.sum = 0;
    }
    // where the one held is at frame t, in the world
    at(t) {
      const d = this.d, p = this.a.p, f = this.dir, L = d.len;
      if (d.path === 'swing') { const u = c1(t / L), k = c1(t / 8), a = u * d.turns * PI * 2, r = this.x0 + (d.r - this.x0) * k; return [p.x + f * cos(a) * r, p.y - (d.lift || 6) * k * (0.6 + 0.4 * u) - abs(sin(a)) * 14 * k - this.y0 * (1 - k)]; }
      if (d.path === 'spin') { const u = c1(t / L); return [this.sx + sin(u * d.turns * PI * 2) * d.r * c1(t / 8), this.sy - ease(u) * d.lift]; }
      if (d.path === 'doors') { const b = [p.x + f * 40, p.y]; if (t < 9) return [this.sx, this.sy]; if (t < 18) return [b[0], this.floor - 96]; const u = c1((t - 18) / (L - 18)); return [b[0], this.floor - 96 * (1 - u * u)]; }
      const K = d.path, o = d.rel ? [this.sx, this.fy, 0, this.fy - this.sy] : [p.x, d.ride ? this.ay : p.y, this.x0, this.y0]; let t0 = 0, x0 = o[2], y0 = o[3];
      for (const k of K) { if (t <= k[0]) { const u = ease(c1((t - t0) / max(1, k[0] - t0))), fall = k[2] === 0 && y0 > 30, w = fall ? c1((t - t0) / max(1, k[0] - t0)) : u; return [o[0] + f * (x0 + (k[1] - x0) * u), o[1] - (y0 + (k[2] - y0) * (fall ? w * w : u))]; } t0 = k[0]; x0 = k[1]; y0 = k[2]; }
      return [o[0] + f * x0, o[1] - y0];
    }
    hit(share, o) {   // through the game's own strike, on the one held and nobody else
      const q = this.v.p, b = q.box(), e = this.a.ents[0], dmg = max(1, round(this.d.dmg * this.k * share)); this.sum += dmg;
      SW.strike(G, Object.assign({ team: 'player', x: b.x - 2, y: b.y - 2, w: b.w + 4, h: b.h + 4, dmg, kx: 0, ky: 0, stun: 30, energy: true, unblockable: true, hold: this, hitSet: new Set(this.a.ents.filter(z => z !== e)), srcX: this.a.p.x, src: null, quiet: true }, o || {}));
    }
    update(g, z) {
      const p = this.a.p, q = this.v.p, d = this.d, f = this.dir;
      if (this.gone) return; if (p.dead || q.dead || p.state === 'hurt' || p.state === 'ult' || V.phase !== 'fight') return this.drop();
      this.t++; const t = this.t;
      if (d.carry && t > d.carry[1] && t <= d.carry[2]) { const n = d.carry[0] / (d.carry[2] - d.carry[1]); const ah = this.at(t)[0]; if (ah < EDGE || ah > z.pw - EDGE) this.wall = this.wall || t; else for (let s = 0; s < n; s++) { if (p.x + f < EDGE + 8 || p.x + f > z.pw - EDGE - 8 || z.hit(p.x + f - p.w / 2, p.y - p.h, p.w, p.h - 2)) { this.wall = this.wall || t; break; } if (!z.hit(p.x + f - 4, p.y, 8, 6, true) && p.onGround) break; p.x += f; } }
      if (d.ride) { const w = this.at(t); p.y = min(this.ay, w[1] + 12); p.vy = 0; }   // he goes up with them
      p.face = f; p.state = 'cast'; p.st = 8; p.castFn = null; p.atk = null; p.vx = 0; if (d.ride) p.vy = 0; else p.vy = max(0, min(p.vy, 2)); this.a.stunT = max(this.a.stunT || 0, 1); p.pose = pose(d, t);
      if (this.wall && d.carry && d.len - d.carry[2] < 10 && t > this.wall + 2) { this.slammed = 1; return this.release(); }   // carried into the edge of the arena: it ends there, against the wall
      const w = this.at(t), n = d.sink ? [w[0], w[1]] : fit(z, q, w[0], w[1]); this.qx = n[0]; this.qy = n[1]; this.x = n[0]; this.y = n[1]; hang(this.v);
      const k = d.tick.length; if (d.tick.includes(t)) { this.hit(CL.SPLIT[1] / k); if (CL.onTick) CL.onTick(this, d.tick.indexOf(t)); }
      if (t >= d.len) this.release();
    }
    release() {
      const a = this.a, p = a.p, q = this.v.p, d = this.d, f = this.dir; this.v.heldBy = null; this.v.stunT = 0; this.v.thrownT = V.t; q.x = this.qx; q.y = min(this.qy, this.fy + 2); { const n = fit(V.zone, q, q.x, q.y); q.x = n[0]; q.y = n[1]; }
      this.gone = true; p.pose = null; a.stunT = 0; this.sk.over = 1;
      const left = this.slammed ? CL.SPLIT[1] * d.tick.filter(k => k > this.t).length / d.tick.length : 0;
      this.hit(CL.SPLIT[2] + left, { kx: this.slammed ? -f * 2.4 : f * d.go[0], ky: this.slammed ? -5 : -d.go[1], stun: 44, heavy: true, down: true, launch: d.go[1] > 6, throwHit: true });
      if (this.slammed && CL.onWall) CL.onWall(this.v, f, 1);
      p.enter(p.onGround ? 'idle' : 'fall'); fx.shake(4 + (d.slam || 0), 10); G.hitstop = max(G.hitstop, d.slam ? 8 : 6); if (CL.onRelease) CL.onRelease(this);
    }
    drop() { this.gone = true; this.v.heldBy = null; this.v.stunT = 0; this.v.thrownT = V.t; this.sk.over = 1; const p = this.a.p; if (p.pose) p.pose = null; if (this.v.p.state === 'hurt') { this.v.p.hurtLen = 14; this.v.p.st = 0; } }
    draw(ctx, cam) { if (CL.drawHold) CL.drawHold(this, ctx, cam, 1); }
  }
  CL.Hold = Hold;
  const pose = (d, t) => { const L = d.look; if (L === 'chain' || L === 'arm' || L === 'ribbon' || L === 'spine') return t < d.len - 8 ? ['a3', t % 12 < 6 ? 0 : 1] : ['a4', 1]; if (L === 'bear' || L === 'claw' || L === 'taiji' || L === 'magnet') return t < d.len - 6 ? ['a4', 0] : ['a4', 1]; if (d.carry && L !== 'gulp') return ['run', (t >> 1) % 8]; return t < d.len - 6 ? ['cast', 1] : ['a4', 1]; };
  // take hold: the skill's own remaining hits and pictures step aside, the throw takes over
  function seize(a, v, sk, k) {
    sk.dead = 1; sk.hide = 1; const p = a.p; for (const s of a.shots) if (s && s._sk === sk && ((s.step && s.n) || s.isMine === undefined && s.p === p && s.foe)) s.gone = true;
    p.pose = null; const h = new Hold(a, v, sk, k); h._sk = sk; a.shots.push(h); v.heldBy = h; v.p.juggle = min(v.p.juggle || 0, 4); hang(v); if (CL.onCatch) CL.onCatch(h);
    return h;
  }
  CL.seize = seize;

  // ================= two skills meet =================
  const say = (x, y, w, how) => { if (CL.onMeet) CL.onMeet(x, y, w, how); else fx.text(x, y, w, '#ffe066'); };
  // stagger the loser of a meeting, whatever they were doing
  function off(f, n, dir) { const q = f.p; if (q.dead || q.state === 'ult' || q.state === 'awaken') return; if (f.sk) f.sk.dead = 1; q.pose = null; q.enter('hurt'); q.hurtLen = n; q.atk = null; q.castFn = null; q.vx = dir * 3; q.vy = -2.2; q.iframes = 0; q.invuln = 0; f.stunT = n - 8; }
  class Back {   // a shot sent home
    constructor(v, a, dmg) { const p = v.p, q = a.p; Object.assign(this, { v, a, dmg, x: p.x, y: p.y - 18, t: 0, w: 16, h: 14, isBack: true, dir: sign(q.x - p.x) }); const m = Math.hypot(q.x - this.x, q.y - 18 - this.y) || 1; this.vx = (q.x - this.x) / m * 8.5; this.vy = (q.y - 18 - this.y) / m * 8.5; }
    update(g, z) {
      if (this.t++ > 90) { this.gone = true; return; } const q = this.a.p, ax = q.x - this.x, ay = q.y - 18 - this.y, m = Math.hypot(ax, ay) || 1; if (this.t < 40) { this.vx += (ax / m * 8.5 - this.vx) * 0.12; this.vy += (ay / m * 8.5 - this.vy) * 0.12; } this.x += this.vx; this.y += this.vy;
      if (SW.strike(G, { team: 'player', x: this.x - 8, y: this.y - 7, w: 16, h: 14, dmg: this.dmg, kx: sign(this.vx) * 3, ky: -2.4, stun: 32, energy: true, back: true, hitSet: new Set(), srcX: this.x - this.vx, quiet: true })) { this.gone = true; if (CL.onBack) CL.onBack(this, true); }
    }
    draw(ctx, cam) { if (CL.drawBack) CL.drawBack(this, ctx, cam); else { ctx.fillStyle = '#fff'; ctx.fillRect(round(this.x - cam.x - 4), round(this.y - cam.y - 2), 8, 4); } }
  }

  const _th = P.takeHit;
  P.takeHit = function (atk, g) {
    const gg = g || this.G || G, v = atk && vsOn(gg) ? fOf(this) : null; if (!v) return _th.apply(this, arguments);
    const a = V.f[1 - v.i];
    if (v.heldBy) return atk.hold === v.heldBy ? _th.apply(this, arguments) : 'none';   // in somebody's grip: only the grip counts
    if (atk.hold || atk.back || !atk.energy || !a.sk || a.p.state === 'ult') return _th.apply(this, arguments);
    if (!cur) { started(a); if (a.p.state === 'attack' || a.p.state === 'airatk' || age(a) > 120) return _th.apply(this, arguments); }   // (a blow, not a skill)
    const s = cur ? (cur.isPuppet ? (cur.job && age(a) <= 90 ? a.sk : null) : cur._sk) : a.sk; if (!s || s.f !== a)   // (Pell's puppet is always there: what it does now is the skill)
      return _th.apply(this, arguments);
    if (s.dead) return 'none';   // this skill was broken off, or its throw is under way
    if (CL.HERO[v.hero]) return _th.apply(this, arguments);   // the ones above the wheel: nothing here touches them
    const free = s.kind !== '*' && !CL.HERO[a.hero], hurtIt = (m, o) => _th.call(this, Object.assign({}, atk, { dmg: max(1, round(atk.dmg * m)) }, o || {}), g);
    const away = sign(this.x - a.p.x), k = s.kind === '*' ? (T[s.id + s.m] ? 'G' : '*') : s.kind, w = CL.wheel && free, mx = (this.x + a.p.x) / 2, near = abs(this.x - a.p.x) < 90;
    if (k === 'G') {
      const d = T[s.id + s.m]; if (!d) return _th.apply(this, arguments);
      if (this.state === 'ult' || this.state === 'awaken' || this.state === 'slip' || this.dead) return _th.apply(this, arguments);
      if (w && CL.live(v, 'P')) { s.dead = 1; s.hide = 1; off(a, 34, -away); say(this.x, this.y - 58, 'TOO HEAVY', 'P'); return 'block'; }
      const c = w && CL.live(v, 'C'); if (!c && (this.iframes > 0 || this.invuln > 0 || this.phaseT > 0)) return _th.apply(this, arguments);
      if (c) { this.iframes = 0; this.invuln = 0; this.riposteT = 0; this.crowDue = false; if (this.phaseT > 0) this.phaseT = 0; if (v.sk) v.sk.dead = 1; for (const q of v.shots) if (q && q.step && q.n && q.p === this) q.gone = true; this.pose = null; }
      if (d.own) { const r = hurtIt(c ? CL.BONUS : 1, { unblockable: true }); if (c && r === 'hit') say(this.x, this.y - 58, 'CAUGHT', 'G'); return r; }
      if (v.thrownT !== undefined && V.t - v.thrownT < CL.GAP && V.t >= v.thrownT) return _th.apply(this, arguments);   // thrown a moment ago: this one is only a blow
      const kk = c ? CL.BONUS : 1, r = hurtIt(d.dmg * CL.SPLIT[0] * kk * ((V.tune && V.tune[a.hero]) || 1) / max(1, atk.dmg), { unblockable: true, kx: 0, ky: -0.1 }); if (r !== 'hit' || this.dead) return r;
      const h = seize(a, v, s, kk); h.through = c || undefined; if (c) say(this.x, this.y - 58, 'CAUGHT', 'G');
      return r;
    }
    if (!w) return _th.apply(this, arguments);
    if (k === 'R') {
      if (CL.live(v, 'C') && !(this.riposteT > 0) && !this.crowDue) {
        if (cur && (cur.vx || cur.vy) && !cur.isHalo) cur.gone = true; s.turned = (s.turned || 0) + 1;
        if (s.turned <= 3) { v.shots.push(new Back(v, a, max(1, round(atk.dmg * 0.8 / ((V.tune && V.tune[v.hero]) || 1))))); this.face = -away; if (s.turned === 1) say(this.x, this.y - 58, 'TURNED', 'C'); }
        return 'block';
      }
      if (CL.live(v, 'P') && !v.sk.landed) { const r = hurtIt(CL.BONUS, { stun: max(atk.stun || 0, 40), heavy: true }); if (r === 'hit') { v.sk.dead = 1; for (const q of v.shots) if (q && q.step && q.n && q.p === this) q.gone = true; say(this.x, this.y - 58, 'BROKEN', 'R'); } return r; }
    } else if (k === 'P') {
      if (CL.live(v, 'G')) { const r = hurtIt(CL.BONUS, { stun: max(atk.stun || 0, 36), heavy: true }); if (r === 'hit') { v.sk.dead = 1; v.sk.hide = 1; say(this.x, this.y - 58, 'TOO HEAVY', 'P'); } s.landed = 1; return r; }
    } else if (k === 'C') {
      if (CL.live(v, 'G') && near && T[v.sk.id + v.sk.m] && !T[v.sk.id + v.sk.m].own && a.p.state !== 'ult' && !(a.thrownT !== undefined && V.t - a.thrownT < CL.GAP)) { seize(v, a, v.sk, 1); s.dead = 1; say(mx, this.y - 58, 'CAUGHT', 'G'); return 'block'; }   // a counter that walks into a grab
      if (CL.live(v, 'R')) { const r = hurtIt(CL.BONUS); if (r === 'hit' && !s.said) { s.said = 1; say(this.x, this.y - 58, 'READ', 'C'); } return r; }
    }
    const r = _th.apply(this, arguments); if (r === 'hit') s.landed = 1; return r;
  };

  // ================= evened out =================
  // The grabs and the ring moved the win rates: measured the same way before and after (Nightmare v Nightmare, all 64 heroes
  // against each other from both sides, 4,032 rounds), heroes with two grabs rose to 65-72% and a few without one fell to 35%.
  // These nudges bring everyone back into the band: [damage, health, skill damage], on top of js/versus-balance.js,
  // js/apex/apex-core.js and js/weak-skills.js. Versus only: story duels keep their own numbers. Itsuki is never in it.
  // With them, the same 4,032 rounds: everybody between 40% (Taro) and 61% (Nami, Apis), Itsuki 60%, nobody outside 30-70%.
  // 2026-12-27: Opal, Slick, Hex and Tessa were set again. Nightmare bots used to take her crystals, his puddles, his ghosts
  // and her dials for attacks and stand there guarding (calm, js/hardcore.js), and their old numbers made up for it. With
  // that gone: Opal 53% (504 rounds; 35% on the old numbers), Slick 50% (28%), Hex 53% (61%), Tessa 50% (38%). All 4,032
  // rounds again: everybody between 38% (Fenn) and 64% (Ume), Itsuki 56%.
  /*TUNE*/
  const TUNE = CL.TUNE = {
    ashka: [0.957, 0.971, 1], bando: [0.95, 0.967, 1], brann: [0.919, 0.945, 1], convergence: [0.829, 0.883, 1],
    dyna: [1, 1.039, 1.121], elixa: [1, 1.025, 1.076], fenn: [0.958, 0.972, 1], fumi: [1, 1.055, 1.173],
    garo: [1, 1.06, 1.192], hart: [1, 1.07, 1.225], hex: [0.86, 0.9, 1], isa: [1, 1.035, 1.109], ivo: [1, 1.033, 1.103],
    jax: [1, 1.052, 1.164], kestra: [1, 1.041, 1.127], kova: [0.833, 0.885, 1], lin: [1, 1.025, 1.076],
    mako: [0.868, 0.91, 1], maren: [1, 1.021, 1.064], mika: [1, 1.038, 1.117], mira: [1, 1.043, 1.135],
    nami: [0.809, 0.869, 1], nyra: [1, 1.025, 1.076], oda: [0.946, 0.964, 1], opal: [1.16, 1.17, 1.18],
    orin: [1, 1.036, 1.111], pell: [0.889, 0.924, 1], sable: [1, 1.084, 1.273], sen: [1, 1.024, 1.074],
    slick: [1, 1.06, 1.08], sora: [1, 1.025, 1.078], tarn: [1, 1.023, 1.07], taro: [1, 1.056, 1.177],
    tessa: [1.14, 1.14, 1.18], thorne: [1, 1.067, 1.215], tor: [1, 1.036, 1.113], ume: [0.85, 0.898, 1],
    vega: [1, 1.05, 1.158], vesna: [1, 1.03, 1.093], vesper: [0.878, 0.917, 1], vex: [0.845, 0.894, 1]
  };
  /*END*/
  const inVs = () => CL.on && G.scene === 'vs' && V.mode !== 'duel';
  let evened = false;
  const even = () => {   // once, when the first round starts: the other tables are only complete after the page has loaded
    if (evened) return; evened = true; const WS = SW.weakSkills;
    Object.keys(TUNE).forEach(h => {
      const d = Object.getOwnPropertyDescriptor(V.tune, h), base = d && d.get; let val = d && !d.get ? d.value : 1;
      const get = () => (base ? base() : val) * (inVs() ? TUNE[h][0] : 1); get.nkBal = true;   // (nkBal: js/versus-balance.js then leaves it alone)
      Object.defineProperty(V.tune, h, { configurable: true, enumerable: true, get, set: v => { if (d && d.set) d.set(v); else val = v; } });
      if (WS && WS.per && TUNE[h][2] !== 1) WS.per[h] = (WS.per[h] || 1) * TUNE[h][2];
    });
  };
  const _hm = P.hpMax; P.hpMax = function () {   // (asked for when a round makes its fighters, before anyone is hit)
    const v = _hm.apply(this, arguments); if (!G.state || !inVs()) return v;
    even(); const t = TUNE[G.state.hero]; return t && t[1] !== 1 ? round(v * t[1]) : v;
  };

  // a new round starts clean
  const _open = V.open; if (_open) V.open = function () { cur = null; return _open.apply(this, arguments); };
})();
