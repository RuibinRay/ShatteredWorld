'use strict';
// Shattered Worlds — Ten, the Underside Rider (The Thorn King). Fifteen, barefoot, brass goggles, and a slab of dead pylon
// stone that wakes when he rides it. He stands on it all the time: it hangs a few pixels over the floor, leans with his
// speed, lags a little when he turns, comes along when he jumps; on the flat he pushes instead of running.
//   passive every new trick makes the next blow harder (+6%, up to four in a row: lamps along the edge of the board, NEW LINE);
//           a blow that lands on him loses them all
//   J       heels and board edges; the last one is the whole board, held by its tail
//   U       Kickflip: the board flips out from under him and hits twice
//   S+U     Pop Up: he stamps on the tail, the nose comes up under a chin, and he goes with it     (launches)
//   I       Grind: a rail of sparks, straight through you
//   S+I     Drop In: up a wall of light, a handplant on its lip, and down on your head             (power)
//   W+O     Board Out: the board flies across the ring and home again; until then he is on foot,
//           barefoot and a third slower                                                            (long range)
//   S+O     Full Tilt: faster, the nose of the board burns, and his dash rams
//   O       No Down: THE CEILING IS A FLOOR. A jump in the air turns him over; stones of the hanging city come together above
//           him and he rides along under them, upside down. J kicks stones loose, U sends the board down, S+U breaks the
//           ceiling over you, I grinds along it in a rain of sparks, S+I is a whole loop. S or jump drops him with a blow.
//           A blow, a hold, a stun, the end of the awakening or of the round takes him down safely (loose() below).
//           Awake on the floor: Kickflip sends a board of light on, Pop Up and Drop In break dead pylons out of the floor,
//           Grind goes off behind him, Board Out throws three.
//   W+I     The Underside: the whole picture turns upside down, he grinds the belly of the hanging city from end to end, its
//           loose stones rain on you, and then the piece he rode comes off, and he rides that down too
(function () {
  const SW = window.SW, TH = SW.thorn, N = SW.ninja; if (!TH) return;
  const G = SW.game, V = SW.versus, I = SW.input, art = SW.art, fx = SW.fx, P = SW.Player.prototype, { c1, ease, out, inn, lerp, h2, sfx, show, burst, rect, blit, sc } = TH, PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor;
  const C = { o: '#ff8a2a', od: '#a8440c', ol: '#ffd08a', c: '#2ae0e8', cd: '#0a5a6a', cl: '#a8fbff', w: '#ffffff', ink: '#070b12', s: '#4a505c', sl: '#9aa2ae', sd: '#23272f' }, HOT = [C.od, C.o, C.ol, C.w], COLD = [C.cd, C.c, C.cl, C.w], BO = [C.od, C.o, C.ol], BCY = [C.cd, C.c, C.cl], RAD = PI / 180;
  const FLOOR = 224, CEIL = 106, HANG = 150, DECK = 12;   // the floor of the ring, the ceiling of No Down, where his feet are kept while he hangs there, how high the board carries him

  // ================= the board: a slab sawn off a dead pylon =================
  const TOPS = TH.mat('stone', '#a2aab6', { len: 6, amp: 0.7 }), SIDE = TH.mat('stone', '#525966', { len: 5, amp: 0.9 }), BACK = TH.mat('stone', '#3c424e', { len: 5, amp: 0.9 });
  const LAMP = { kind: 'glow', len: 4, amp: 0.5, ramp: ['#042a34', '#0a5a6a', '#14b0bc', '#2ae0e8', '#a8fbff', '#ffffff'] }, HARD = { kind: 'ice', len: 7, amp: 0.6, ramp: ['#042a34', '#0a5a6a', '#1290a0', '#2ae0e8', '#8af4fa', '#d8feff'] };
  const HD = 6.3, HT = 3.1, STEPS = 48;
  // i: its slope (48 steps of a turn), roll: 16 steps round its long axis, yaw: how much of its length shows, lit: made of light (the echoes)
  const slab = (i, roll, yaw, lit) => sc(['tenboard', i, roll, yaw, lit ? 1 : 0].join(), 60, 60, 30, 30, S => {
    S.rotate(i / STEPS * PI * 2); S.scale(yaw, 1); const a = roll / 16 * PI * 2 + 0.36, s = sin(a), c = cos(a);
    const rail = (z, y, x0, x1, sd) => { const L = []; for (let k = 0; k <= 8; k++) { const x = lerp(x0, x1, k / 8), b = -max(0, abs(x) - 11) * 0.3; L.push([x, z * s + (y + b) * c + (k % 8 ? (h2(k, sd) - 0.5) * 1.3 : 0)]); } return L; };
    const A = rail(HD, -HT, -19, 18, 1), B = rail(HD, HT, -17.5, 20, 2), D = rail(-HD, HT, -18.5, 17.5, 3), E = rail(-HD, -HT, -18, 16.5, 4), gz = HD * 0.84, F = rail(gz, HT + 3, -14, 16, 5), H = rail(-gz, HT + 3, -14, 15, 6), F0 = rail(gz, HT - 0.4, -14, 16, 5), H0 = rail(-gz, HT - 0.4, -14, 15, 6);
    const face = (m, p, q, z, b, h, o) => { const ys = p.concat(q).map(v => v[1]); if (max(...ys) - min(...ys) < 1) return; S.group(lit ? HARD : m, Object.assign({ z, sm: 0.4, sd: z * 7 + 3 }, o), () => S.slab(p.concat(q.slice().reverse()), b, h, { dir: 0 })); };
    const glow = z => { if (c > 0.05) face(LAMP, F0, F, z, 1, 2.2, { dark: -0.12 }); if (c < -0.05) face(LAMP, H0, H, z, 1, 2.2, { dark: -0.12 }); if (s < -0.05) face(LAMP, F, H, z + 1, 2.4, 3.4, { dark: 0.05 }); };
    if (s >= 0) glow(0);
    if (s > 0.05) face(TOPS, E, A, 8, 1.8, 2.6, { dark: 0.1 }); if (c > 0.05) face(SIDE, A, B, 6, 1.6, 2.4); if (c < -0.05) face(BACK, E, D, 6, 1.6, 2.4); if (s < -0.05) face(SIDE, D, B, 4, 1.8, 2.4, { dark: -0.1 });
    if (s < 0) glow(12);
    if (!lit && s > 0.2) { const m = (x, u) => [x, lerp(-HD, HD, u) * s - HT * c]; S.ln([m(-9, 0), m(-6, 0.5), m(-8, 1)], '#3a404c', 1, { on: true }); S.ln([m(7, 0), m(5, 0.4), m(8, 0.7), m(7, 1)], '#3a404c', 1, { on: true }); }   // cracks across the deck
    if (!lit && c > 0.3) { const m = (x, u) => [x, HD * s + lerp(-HT, HT, u) * c]; S.ln([m(-8, 0), m(-10, 0.6), m(-7, 1)], C.c, 1, { on: true }); S.ln([m(7, 0.1), m(9, 0.6), m(6, 1)], '#14b0bc', 1, { on: true }); S.ln([m(-16.5, 0.1), m(-16, 1)], '#8a929e', 1, { on: true }); S.ln([m(-14, 0.15), m(-13.6, 1)], '#767e8a', 1, { on: true }); }   // light in the cracks; the marks of the saw at its tail
  }, { edge: lit ? '#042a34' : C.ink });
  // the board with its middle at (x, y); a: slope in degrees, + is nose down; yaw < 0: turned round
  function brd(ctx, x, y, d, a, roll, yaw, lit, al) {
    yaw = yaw === undefined ? 1 : yaw; const t = yaw < 0, w = abs(yaw) > 0.8 ? 1 : abs(yaw) > 0.45 ? 0.62 : 0.3, i = ((R((t ? -a : a) / 360 * STEPS) % STEPS) + STEPS) % STEPS; blit(ctx, slab(i, ((R(roll || 0) % 16) + 16) % 16, w, lit), x, y, t ? -d : d, al);
  }

  // ================= his body: a rider's stances, baked into his own sheets only =================
  const SCALE = 0.95, Pz = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, o) => Object.assign({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk }, o || {});
  const mixP = (a, b, t) => { const o = {}; new Set(Object.keys(a).concat(Object.keys(b))).forEach(k => { const x = a[k], y = b[k]; o[k] = typeof x === 'number' && typeof y === 'number' ? x + (y - x) * t : (t < 0.5 ? (x !== undefined ? x : y) : (y !== undefined ? y : x)); }); return o; };
  const POSE = {
    idle: [Pz(9, 42, 28, -62, -8, 58, 54, -20, 30, { tr: 30 }), Pz(12, 38, 34, -66, -4, 62, 60, -18, 34, { tr: 36 })],
    run: [   // one push, one glide: the back foot swings down in front of the board, stamps back, and comes up again
      Pz(22, -10, 50, 40, 40, 58, 70, 40, 60, { tr: 74 }), Pz(27, -30, 44, 56, 30, 78, 112, 26, 6, { tr: 80 }), Pz(31, -36, 40, 50, 30, 88, 128, -4, 2, { tr: 84 }), Pz(31, 10, 40, 10, 40, 78, 110, -38, 4, { tr: 88 }),
      Pz(26, 44, 34, -48, 12, 60, 66, -58, 44, { tr: 86 }), Pz(22, 54, 22, -72, -8, 58, 58, -30, 44, { tr: 80 }), Pz(20, 50, 24, -74, -10, 58, 56, -20, 32, { tr: 76 }), Pz(20, 30, 40, -40, 14, 58, 60, 4, 44, { tr: 74 })],
    jump: [Pz(34, 16, 6, -96, -14, 78, 104, 22, 98, { tr: 20 })],
    fall: [Pz(4, 128, 18, -118, -16, 46, 48, -6, 44, { tr: 158 })],
    dash: [Pz(46, 62, 16, -64, -8, 76, 100, 14, 88, { tr: 90 })],
    guard: [Pz(-6, 74, 40, 62, 66, 26, 30, -24, 20, { tr: 24 })],
    hurt: [Pz(-22, -30, 20, -56, 10, 40, 44, -6, 36, { tr: 30 })],
    a1: [Pz(-2, 30, 60, -40, 40, 70, 118, -4, 40), Pz(-24, 26, 40, -70, 14, 90, 2, 0, 30, { tr: 40 }), Pz(-6, 34, 50, -50, 30, 60, 74, -6, 38)],
    a2: [Pz(22, -34, 40, 30, 70, 56, 72, 0, 56), Pz(2, 92, 6, -96, -6, 46, 46, -14, 36, { tr: 60 }), Pz(8, 50, 40, -60, 24, 46, 48, -8, 40)],
    a3: [Pz(-4, 40, 50, -60, 30, 74, 96, -2, 50), Pz(-30, 60, 10, -100, -6, 100, 20, 2, 26, { tr: 40 }), Pz(-8, 44, 40, -54, 26, 62, 70, -6, 40)],
    a4: [Pz(-16, 166, 16, 156, 26, 30, 30, -26, 16, { tr: 10 }), Pz(38, 66, 2, 58, 10, 56, 48, -36, 8, { tr: 80 }), Pz(24, 50, 16, 44, 22, 44, 38, -30, 10, { tr: 60 })],
    launcher: [Pz(18, -24, 40, -60, 30, 72, 104, 6, 78), Pz(-22, 156, 8, -70, 10, 92, 60, -2, 14, { tr: 10 }), Pz(-8, 120, 20, -60, 20, 64, 60, -6, 28)],
    sweep: [Pz(30, 12, 4, -70, 10, 80, 122, 24, 116), Pz(36, 10, 0, -118, -4, 92, 112, 14, 124, { tr: 60 }), Pz(28, 14, 6, -80, 10, 78, 118, 20, 112)],
    air: [Pz(12, 120, 20, -104, -10, 84, 112, 30, 104, { tr: 100 }), Pz(-14, 70, 20, -120, -6, 46, 10, 14, 30, { tr: 150 }), Pz(4, 80, 20, -90, 0, 52, 60, 4, 60, { tr: 120 })],
    cast: [Pz(4, -16, 44, -66, 24, 50, 60, -4, 50), Pz(14, 88, 4, -70, 14, 52, 54, -14, 36, { tr: 50 }), Pz(10, 64, 24, -56, 22, 46, 48, -10, 40)],
    special: [Pz(18, -30, 50, -76, 30, 64, 86, 4, 66), Pz(-10, 128, 8, -116, -8, 46, 42, -14, 30, { tr: 60 }), Pz(4, 70, 26, -74, 14, 48, 50, -8, 40)],
    charge: [Pz(16, 22, 96, -18, 106, 62, 84, 4, 68, { tr: 150 }), Pz(18, 26, 100, -14, 110, 65, 90, 6, 72, { tr: 165 })],
    cling: [Pz(-10, 100, 36, 60, 50, 60, 90, 10, 70)],
    cheer: [Pz(-8, 168, 6, -36, 40, 10, 8, -12, 6, { tr: 40 })],
    land: [Pz(26, 34, 30, -60, 14, 74, 112, 14, 108, { tr: 120 })], turn: [Pz(0, 60, 20, -60, 10, 40, 44, -14, 36)],
    hurtb: [Pz(-34, -70, 20, -95, 20, 50, 50, -14, 36, { tr: 18 })], hurtf: [Pz(28, 45, 40, 35, 45, 36, 50, -24, 40, { tr: 70 })],
    win1: [Pz(-8, 172, 6, -36, 40, 12, 8, -12, 6, { tr: 40 }), Pz(-10, 178, 2, -40, 44, 14, 10, -12, 6, { tr: 44 })], win2: [Pz(-6, 66, 122, 70, 118, 12, 8, -12, 6), Pz(-4, 68, 124, 72, 116, 12, 8, -12, 6)], win4: [Pz(-8, 172, 6, -36, 40, 12, 8, -12, 6), Pz(-10, 178, 2, -40, 44, 14, 10, -12, 6)],
    // only his
    tflip: [Pz(8, 96, 14, -98, -10, 88, 108, 0, 98, { tr: 130 }), Pz(16, 60, 24, -66, 20, 62, 82, 2, 66, { tr: 60 })],
    tpop: [Pz(20, -24, 36, -66, 26, 74, 104, 4, 74), Pz(-18, 158, 6, -60, 14, 92, 88, -4, 18, { tr: 10 })],
    tgrind: [Pz(-8, 58, 16, -112, -12, 66, 74, 10, 70, { tr: 88 }), Pz(-14, 66, 12, -122, -10, 70, 72, 14, 76, { tr: 96 })],
    tclimb: [Pz(30, 56, 24, -60, 20, 66, 90, 6, 74, { tr: 84 })], tplant: [Pz(-6, 176, 4, -24, 14, 56, 90, 8, 80, { tr: 176 })], tspin: [Pz(40, 24, 12, -70, 10, 88, 112, 40, 112, { tr: 90 })],
    tslam: [Pz(-6, 132, 16, -128, -14, 40, 34, -4, 34, { tr: 172 }), Pz(34, 40, 6, -104, -4, 88, 128, 30, 130, { tr: 110 })],
    tthrow: [Pz(16, 40, 50, -60, 20, 30, 34, -48, 50, { tr: 40 }), Pz(-22, -40, 10, 66, 8, 88, 4, -6, 10, { tr: 60 }), Pz(-4, 36, 36, -30, 34, 34, 22, -16, 14)],
    tgog: [Pz(-4, 100, 96, -34, 30, 34, 30, -18, 22, { tr: 24 }), Pz(4, 78, 108, -40, 34, 40, 36, -16, 26, { tr: 40 })],
    widle: [Pz(4, 20, 50, -20, 40, 20, 18, -16, 14), Pz(6, 24, 54, -18, 44, 24, 24, -16, 18)], wrun: null, wjump: [Pz(6, 124, 26, -50, 26, 50, 76, -8, 40, { tr: 30 })], wfall: [Pz(0, 124, 16, -110, -10, 26, 30, -20, 34, { tr: 150 })], wdash: [Pz(36, 70, 90, -50, 30, 60, 60, -50, 20, { tr: 90 })]
  };
  POSE.wrun = [Pz(16, -44, 60, 50, 66, 46, 6, -40, 34, { tr: 74 }), Pz(18, -26, 64, 32, 68, 28, 26, -48, 66, { tr: 80 }), Pz(16, 0, 70, 6, 70, 6, 10, 14, 90, { tr: 74 }), Pz(14, 26, 68, -26, 60, -16, 10, 46, 66, { tr: 66 })]; POSE.wrun = POSE.wrun.concat(POSE.wrun.map(p => Object.assign({}, p, { aF: p.aB, aFe: p.aBe, aB: p.aF, aBe: p.aFe, lF: p.lB, lFk: p.lBk, lB: p.lF, lBk: p.lFk })));
  ['a1', 'a2', 'a3', 'a4', 'launcher', 'sweep', 'air', 'cast', 'special'].forEach(n => { const f = POSE[n]; POSE[n + '~'] = [mixP(f[0], f[1], 0.55), mixP(f[1], f[2], 0.45)]; });
  const OWN = Object.keys(POSE).filter(n => /^[tw]/.test(n) && !/^(turn|win)/.test(n)), _bake = art.bake;
  art.bake = function (id, cfg, set) {
    if (!/^ten(_aw)?[+!]?$/.test(id)) return _bake.apply(this, arguments);
    const PO = art.POSES, SE = art.SETS, keep = {}, was = SE[set]; Object.keys(POSE).forEach(n => { keep[n] = PO[n]; PO[n] = POSE[n]; }); if (set === 'hero') SE[set] = was.concat(OWN);
    try { return _bake.apply(this, arguments); } finally { SE[set] = was; Object.keys(keep).forEach(n => { if (keep[n] === undefined) delete PO[n]; else PO[n] = keep[n]; }); }
  };
  const foot = (l, k) => (cos(l * RAD) + cos((l - k) * RAD)) * 7 * SCALE, DIP = POSE.run.map(p => R(max(foot(p.lF, p.lFk), foot(p.lB, p.lBk)) - foot(p.lF, p.lFk)));   // how far the pushing foot reaches below the deck

  // ================= what belongs to one Ten: where his board is, and what holds him up =================
  const cm = { x: 0, y: 0 };   // where the picture stands, shaking included (P.draw below)
  const mine = g => !!g && !!g.state && g.state.hero === 'ten';
  const st = p => p.thT || (p.thT = { t: 0, L: DECK, tilt: 0, sx: 0, turn: 9, face: p.face, flip: 0, tr: 0, held: 0, o: null, on: -9, c: null, away: null, ram: null, cool: 0 });
  const foeB = p => { const f = TH.foe(p); return f && f.p && !f.p.dead ? f.p : null; }, clampX = (z, x) => SW.clamp(x, 18, z.pw - 18);
  const flying = q => !!(q.away && !q.away.gone), riding = q => !flying(q), topOf = p => { const q = p.thT; return !!(q && q.c && q.c.s === 'on' && p.awakeT > 0); };
  // a skill moves the board itself for this frame: o { x, y in the world (its middle), a slope, roll, yaw, d, lit, front: drawn over him, none: not drawn }
  const board = (q, o) => { q.o = o; q.on = q.t; };
  const swing = (K, t) => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const a = K[i], b = K[min(K.length - 1, i + 1)], u = b[0] > a[0] ? c1((t - a[0]) / (b[0] - a[0])) : 0; return [1, 2, 3, 4, 5].map(j => lerp(a[j] === undefined ? (j === 5 ? 1 : 0) : a[j], b[j] === undefined ? (j === 5 ? 1 : 0) : b[j], u)); };
  // what the board does while he strikes: [frame, forward, up or down, slope, roll, yaw], from its place under his feet
  const BLOW = {
    a1: [[0, 0, 0, 0], [3, -5, 1, 8], [4, 13, -4, -16], [8, 14, -4, -18], [14, 0, 0, -4]],
    a2: [[0, 0, 0, 0, 0, 1], [3, -4, 0, 4, 0, 0.8], [4, 9, -2, -6, 0, 0.2], [6, 16, -3, -8, 0, -0.7], [8, 15, -3, -6, 0, -1], [12, 6, -1, 0, 0, -0.3], [15, 0, 0, 0, 0, 1]],
    a3: [[0, 0, 0, 0], [4, -2, 1, 12], [5, -4, -9, -52], [9, -4, -10, -58], [17, 0, 0, 0]],
    a4: [[0, 0, 3, 0], [3, -4, -20, -64], [6, -9, -45, -122], [8, -5, -49, -104], [9, 27, -30, -12], [10, 32, -10, 26], [17, 32, -9, 27], [21, 16, 0, 12], [26, 0, 3, 0]],
    launcher: [[0, 0, 0, 0], [5, -5, 2, 14], [6, 7, -15, -70], [8, 9, -22, -88], [13, 9, -22, -88], [19, 2, -4, -26], [24, 0, 0, 0]],
    sweep: [[0, 0, 0, 0, 0, 1], [5, -7, 0, 0, 0, 0.6], [7, 12, 0, 4, 0, 0.2], [9, 23, 0, 2, 0, -0.9], [12, 24, 0, 0, 0, -0.3], [15, 15, 0, 0, 0, 0.8], [24, 0, 0, 0, 0, 1]],
    air: [[0, 0, 0, -10], [2, -3, -2, -20], [3, 7, 4, 24], [8, 8, 5, 28], [13, 0, 0, 0]]
  };
  // how high the board carries his feet, by what he is doing
  const liftOf = (p, q) => { const s = p.state; if (!riding(q) || p.dead) return 0; if (s === 'guard' || s === 'awaken' || s === 'ult' || s === 'charge') return 0; if (s === 'attack' && p.atk) return p.atk.anim === 'a4' ? (p.st < 19 ? 0 : 8) : p.atk.anim === 'sweep' ? 7 : DECK; return DECK; };
  // where it lies while no skill moves it: [x, y of its middle from his feet, slope, roll, yaw, in front of him]
  function rest(p, q) {
    const s = p.state, t = p.st || 0;
    if (p.wallT > 0) return [8, -12, -88, 0, 1, 1]; if (s === 'guard') return [13, -19, -84, 4, 1, 1]; if (s === 'awaken' || s === 'ult' || s === 'charge') return [-13, -19, -88, 4, 1, 0];
    if ((s === 'attack' || s === 'airatk') && p.atk && BLOW[p.atk.anim]) { const k = swing(BLOW[p.atk.anim], t * (p.atk.anim === 'air' && p.atk.dur > 14 ? 0.72 : 1)); return [k[0], k[1] + 3, k[2], k[3], k[4], p.atk.anim === 'a4' ? 1 : 0]; }
    if (s === 'dash') return [0, 3, -9, 0, 1, 0]; if (s === 'hurt') return [-3 + sin(q.t * 0.7) * 3, 5, 14 + sin(q.t * 0.5) * 16, 0, 1, 0];
    const yaw = q.turn < 8 ? -cos(min(1, (q.turn + 1) / 8) * PI) : 1; return [q.sx, 3 + (p.onGround ? R(sin(q.t * 0.08)) * 0.5 : 0), q.tilt, 0, yaw, 0];
  }
  // light under the board: a flat pool on the floor, weaker the higher he is
  function pool(ctx, x, h, w, t) { const a = ctx.globalAlpha, k = c1(1 - h / 70); if (k <= 0) return; const W2 = w * (0.7 + 0.3 * k); ctx.globalAlpha = a * 0.5 * k; rect(ctx, C.cd, x - W2 / 2, 0, W2, 2); ctx.globalAlpha = a * 0.85 * k; rect(ctx, C.c, x - W2 * 0.36, 0, W2 * 0.72, 1); for (let i = 0; i < 5; i++) if ((t + i * 5) % 14 < 6) rect(ctx, C.cl, x - W2 * 0.4 + W2 * 0.8 * h2(i, 3), 0, 3, 1); ctx.globalAlpha = a; }
  // how many tricks in a row were new: lamps along the edge of the board
  function lamps(ctx, x, y, d, a, n, t) { const ca = cos(a * RAD), sa = sin(a * RAD); for (let i = 0; i < n; i++) { const u = (i - 1.5) * 7.4, X = x + d * (ca * u - sa * 3), Y = y + sa * u + ca * 3; rect(ctx, C.ink, X - 2, Y - 2, 4, 4); rect(ctx, (t + i * 4) % 16 < 5 ? C.w : C.o, X - 1, Y - 1, 2, 2); } }
  // the wake behind it: thin stripes of light, orange over them when he is in Full Tilt
  function wake(ctx, x, y, d, v, tilt, t) { const n = tilt ? 9 : 5, l = min(1, abs(v) / 2.4); if (l < 0.25) return; for (let i = 0; i < n; i++) { const k = (h2(i, 4) + t * 0.13 * (0.7 + h2(i, 6))) % 1, w = (tilt ? 30 : 17) * l * (0.4 + 0.6 * h2(i, 9)) * (1 - k), X = x - d * (17 + k * (tilt ? 34 : 18)), Y = y + 1 + (h2(i, 2) - 0.5) * 7; rect(ctx, i % 3 === 0 && tilt ? C.o : i % 2 ? C.c : C.cd, d > 0 ? X - w : X, Y, w, i % 4 ? 1 : 2); if (k < 0.4) rect(ctx, C.cl, d > 0 ? X - w * 0.4 : X, Y, w * 0.4, 1); } }
  const fresh = q => (q.o && q.on >= q.t - 1 ? q.o : null), spun = q => !!(q.sp && q.sp.n >= q.t - 1);
  const put = (ctx, q, d, o, dy) => brd(ctx, R(o.x - cm.x), R(o.y - cm.y) + (dy || 0), o.d || d, o.a || 0, o.roll, o.yaw, o.lit);
  const draw = {
    before(ctx, p, x, y) {
      if (p.thHide > 0 && p.state === 'ult') return; const q = st(p), d = p.face, t = q.t, o = fresh(q), y1 = y - q.dip;
      if (q.k > 0 || spun(q)) { if (!o && riding(q)) { const b = q.k >= 1 && !spun(q) ? [q.sx, 3, q.tilt] : [0, 3, 0]; if (!spun(q)) wake(ctx, x, y1 + 4, d, p.vx, p.modeT > 0, t); brd(ctx, x + d * b[0], y1 + b[1], d, b[2], 0, 1); if (q.tr) lamps(ctx, x + d * b[0], y1 + b[1], d, b[2], q.tr, t); } return; }   // turned over: P.draw below has turned the picture
      const fy = p.onGround ? y1 + q.L : FLOOR - cm.y + q.L - q.dip;
      if (o) { if (!o.none) { ctx.save(); ctx.translate(0, fy); pool(ctx, R(o.x - cm.x), FLOOR - o.y - 6, 34, t); ctx.restore(); if (!o.front) put(ctx, q, d, o, q.L - q.dip); } return; }
      if (!riding(q)) return;
      const b = rest(p, q), X = x + d * b[0], Y = y1 + b[1]; ctx.save(); ctx.translate(0, fy); pool(ctx, X, fy - Y - 6, 38 * max(0.4, abs(b[4])) * max(0.35, abs(cos(b[2] * RAD))), t); ctx.restore();
      if (p.state === 'run' || p.state === 'dash' || p.state === 'jump' || p.state === 'fall') wake(ctx, X, Y, d, p.vx, p.modeT > 0, t);
      if (!b[5]) { brd(ctx, X, Y, d, b[2], b[3], b[4]); if (q.tr) lamps(ctx, X, Y, d, b[2], q.tr, t); if (p.modeT > 0) nose(ctx, X, Y, d, b[2], t); }
    },
    after(ctx, p, x, y) {
      if (p.thHide > 0 && p.state === 'ult') return; const q = st(p), d = p.face, t = q.t, o = fresh(q); if (q.k > 0 || spun(q)) return; if (o) { if (o.front && !o.none) put(ctx, q, d, o, q.L - q.dip); return; }
      if (!riding(q)) return; const b = rest(p, q); if (b[5]) { brd(ctx, x + d * b[0], y - q.dip + b[1], d, b[2], b[3], b[4]); if (q.tr) lamps(ctx, x + d * b[0], y - q.dip + b[1], d, b[2], q.tr, t); }
      if (p.state === 'run' && q.dip > 3) for (let i = 0; i < 4; i++) rect(ctx, i % 2 ? '#8a8494' : '#5a5668', x - d * (6 + i * 5), y + q.L - q.dip - 1 - i, 4 - i, 1);   // the foot that pushes
    }
  };
  // Full Tilt: the nose burns
  function nose(ctx, x, y, d, a, t) { const X = x + d * cos(a * RAD) * 18, Y = y + sin(a * RAD) * 18; for (let i = 0; i < 6; i++) { const k = (h2(i, 7) + t * 0.16) % 1; rect(ctx, k < 0.3 ? C.ol : k < 0.7 ? C.o : C.od, X - d * k * 13 + (h2(i, 3) - 0.5) * 5, Y - 1 + (h2(i, 5) - 0.6) * 7 - k * 3, 3 - R(k * 2), 2); } rect(ctx, C.ol, X - 1, Y - 2, 3, 4); rect(ctx, C.w, X, Y - 1, 2, 2); }

  // ================= his picture: lifted onto the deck, turned over on the ceiling, barefoot while the board is away =================
  const WALK = { idle: 'widle', run: 'wrun', jump: 'wjump', fall: 'wfall', dash: 'wdash' }; let onFoot = false, gog = false;
  const _ad = art.draw; art.draw = function (ctx, id, anim, fi, x, y, flip, o) { if (gog && id === 'ten') id = 'ten_aw'; if (onFoot && WALK[anim] && (id === 'ten' || id === 'ten_aw')) anim = WALK[anim]; return _ad.call(this, ctx, id, anim, fi, x, y, flip, o); };
  // k: 0 on the floor, 1 on the ceiling; between them he turns over around his middle, half a twist in it
  function over(ctx, q, d, sx, sy, up) {
    const k = q.k, hop = q.hopT >= q.t - 1 ? q.hop : 0, cy = lerp(sy - q.L - 16, up + DECK + 16 + hop, k), a = R(k * 4) * 45; ctx.imageSmoothingEnabled = false; ctx.translate(sx, R(cy)); if (a > 90 || (a === 90 && k > 0.5)) { ctx.scale(1, -1); if (a < 180) ctx.rotate(-d * (180 - a) * RAD); } else if (a) ctx.rotate(-d * a * RAD); ctx.translate(-sx, -(sy - 16));
  }
  const _pd = P.draw; P.draw = function (ctx, cam, g) {
    if (!TH.on || !mine(g)) return _pd.apply(this, arguments);
    const p = this, q = st(p), sx = R(p.x - cam.x), sy = R(p.y - cam.y), was = p.state, atk = p.atk, s0 = p.st; let r; cm.x = cam.x; cm.y = cam.y;
    if (p.dead) { if (riding(q)) { ctx.save(); const gy = p.onGround ? sy : FLOOR - cam.y; brd(ctx, sx - p.face * 22, gy - 6, p.face, p.onGround ? 0 : q.t * 9, 0, 1); ctx.restore(); } return _pd.apply(this, arguments); }
    const on = riding(q), o = fresh(q), sp = spun(q), free = q.k > 0 || sp; q.dip = was === 'run' && on && !free ? DIP[floor(p.runT / 2.6) % 8] : 0; onFoot = !on; gog = !!q.gog && was === 'ult';
    if (q.k > 0) TH.guard(roof)(ctx, p, q, cam); if (free && o && !o.none && !o.front) { ctx.save(); put(ctx, q, p.face, o); ctx.restore(); }
    ctx.save(); try {
      if (sp) { const w = q.sp; ctx.imageSmoothingEnabled = false; ctx.translate(R(w.x - cam.x), R(w.y - cam.y)); if (w.rot) ctx.rotate(w.rot); ctx.scale(w.mx, w.my); ctx.translate(-sx, -(sy - 16)); }
      else if (q.k > 0) { over(ctx, q, p.face, sx, sy, CEIL - cam.y); if (q.c && q.c.s === 'on' && was === 'fall') { if (q.kick > 0) { p.state = 'attack'; p.atk = KICK; p.st = 12 - q.kick; } else p.state = abs(p.vx) > 0.5 ? 'run' : 'idle'; if (p.state === 'run') { q.dip = DIP[floor(p.runT / 2.6) % 8]; ctx.translate(0, q.dip); } } }
      else ctx.translate(0, q.dip - R(q.L));
      r = _pd.apply(this, arguments);
    } finally { p.state = was; p.atk = atk; p.st = s0; onFoot = gog = false; ctx.restore(); }
    if (free && o && o.front && !o.none) { ctx.save(); put(ctx, q, p.face, o); ctx.restore(); } return r;
  };
  const KICK = { anim: 'a3', dur: 17, hitAt: 5, hitEnd: 9, box: [0, 0, 1, 1], dmg: 0 };

  // ================= No Down: the ceiling is a floor =================
  const fighting = () => G.scene !== 'vs' || V.phase === 'fight';
  const loose = (p, f) => p.dead || p.awakeT <= 1 || !!p.held || p.state === 'hurt' || p.state === 'ult' || p.state === 'awaken' || !fighting() || !!(f && (f.heldBy || f.stunT > 0 || f.frozen > 0));
  function leave(p, q) { if (!q.c) return; q.c = null; q.late = null; if (!p.dead && !p.held && p.vy < 0.6) p.vy = 0.6; }
  // stones of the hanging city: they come together over him while he rides and go apart behind him
  const PLATE = TH.mat('stone', '#5c6474', { len: 7, amp: 0.8 }), RUST = TH.mat('metal', '#6a4a38', { len: 5, amp: 0.8 });
  const tile = i => sc('tenroof' + i, 34, 46, 17, 40, S => {
    const h = [17, 24, 14, 20, 27][i], j = k => (h2(k, i + 3) - 0.5) * 5; if (i % 2) S.group(RUST, { z: 0, sm: 0, sd: i }, () => { S.slab([[-3, -h - 7], [0, -h - 9], [0, -6], [-3, -6]], 1, 2); S.slab([[4, -h - 3], [6, -h - 2], [6, -6], [4, -6]], 1, 2); });
    S.group(PLATE, { z: 4, sm: 0.6, sd: 5 + i * 7 }, () => S.slab([[-8.5, 0], [8.5, 0], [8.5, -h + 3 + j(1)], [5, -h + j(2)], [0, -h + 2 + j(3)], [-4, -h - 2 + j(4)], [-8.5, -h + 4 + j(5)]], 2.4, 5));
    S.group(TOPS, { z: 14, sm: 0, sd: 9 + i }, () => S.slab([[-8.5, 1], [8.5, 1], [8.5, -3], [-8.5, -3]], 1, 2, { dir: 0 })); S.ln([[-8, -h * 0.5], [-2, -h * 0.5 - 2], [2, -h * 0.4], [8, -h * 0.46]], '#2a2f3a', 1, { on: true }); S.ln([[j(6) * 1.6, -4], [j(7) * 1.6, -9], [j(8) * 1.6, -13]], C.cd, 1, { on: true }); S.px(j(7) * 1.6, -9, C.c, true); S.ln([[8, -3], [8, -h * 0.7]], '#23272f', 1, { on: true });
    if (i !== 2) for (const [x, y] of [[-4, 9], [3, 14], [-3, 19]].slice(0, i === 0 ? 1 : i === 3 ? 2 : 3)) { S.poly([[x - 1.5, -y - 3], [x + 1.5, -y - 3], [x + 1.5, -y], [x - 1.5, -y]], '#3a1c08', { on: true }); S.px(x, -y - 1, '#ffb040', true); S.px(x - 1, -y - 1, '#ffe0a0', true); S.px(x, -y - 2, '#d8702a', true); S.px(x - 1, -y - 2, '#ffb040', true); }   // somebody lives there: windows
  }, { edge: C.ink });
  function roof(ctx, p, q, cam) {
    const y = R(CEIL - cam.y), r = 84 * out(q.k), a0 = ctx.globalAlpha; for (let i = floor((p.x - 92) / 16); i <= Math.ceil((p.x + 92) / 16); i++) { const X = i * 16 + 8, k = c1((r - abs(X - p.x)) / 24); if (k <= 0) continue; ctx.globalAlpha = a0 * c1(k * 1.7); blit(ctx, tile(floor(h2(i, 3) * 4.99)), R(X - cam.x), y - R((1 - out(k)) * (18 + h2(i, 5) * 22)), i % 2 ? 1 : -1, ctx.globalAlpha); }
    ctx.globalAlpha = a0; if (q.k > 0.7) { const x = R(p.x - cam.x); for (let i = 0; i < 9; i++) if ((q.t + i * 5) % 16 < 9) rect(ctx, i % 3 ? C.c : C.cl, x - 18 + i * 4 + (h2(i, 4) - 0.5) * 3, y, 3, 1); rect(ctx, C.cd, x - 19, y + 1, 38, 1); }
  }
  // a stone out of the ceiling. o { x, vx, dmg, s size 0-2, atk, delay, skill: it belongs to the skill of the moment }
  const ROCKS = [[11, 1.9], [16, 2.6], [24, 3.4]];
  const rock = (s, i, v) => sc(['tenrock', s, i, v].join(), 48, 48, 24, 24, S => { S.rotate(i / 12 * PI * 2); const r = ROCKS[s][0] / 1.7, P0 = []; for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2, w = r * (0.82 + h2(k, v * 5 + s) * 0.42); P0.push([cos(a) * w * 1.2, sin(a) * w]); } S.group(PLATE, { sm: 0.4, sd: 3 + v }, () => S.slab(P0, ROCKS[s][1], 7)); S.ln([[-r * 0.8, -r * 0.2], [0, r * 0.1], [r * 0.5, -r * 0.4]], '#23272f', 1, { on: true }); S.ln([[-r * 0.2, r * 0.8], [0, r * 0.1], [r * 0.7, r * 0.5]], C.c, 1, { on: true }); S.px(0, r * 0.1, C.cl, true); }, { edge: C.ink });
  function shatter(z, x, y, s) { const r = ROCKS[s][0]; burst(z, x, y - r * 0.3, { r: r * 0.9, n: 7, cols: ['#23272f', '#8a92a0', '#d8dee8'], life: 16 }); show(z, x, y, 26, (ctx, sx, sy, t) => { TH.puffs(ctx, sx, sy - 3, r * 1.5, t / 26, ['#2a2c38', '#5c6474', '#9aa2ae'], { n: 7, rise: 5, flat: 0.4 }); for (let i = 0; i < 4 + s; i++) { const vx = (h2(i, 3) - 0.5) * 4.4, vy = -2.4 - h2(i, 5) * 2, X = sx + vx * t, Y = min(sy - 2, sy + vy * t + t * t * 0.17); if (t > 14 + i * 3) continue; blit(ctx, rock(0, (i * 5 + t) % 12, i % 3), X, Y, 1, 1, 0.45, 0.45); } }); }
  function stone(p, z, o) {
    const s = o.s || 0, r = ROCKS[s][0], hs = new Set(), sd = R(o.x) % 3, d0 = o.delay || 0; let vy = o.vy || 2.2, ang = 0;
    const v = show(z, o.x, CEIL + 4, 90, (ctx, sx, sy, t, w) => {
      if (t <= d0) { const k = t / max(1, d0); for (let i = 0; i < 3; i++) rect(ctx, i ? '#8a92a0' : C.c, sx + (h2(i, 7) - 0.5) * r * 1.6, sy + k * (8 + i * 9), 1, 2); return; }
      const l = min(40, w.vy0 * 4); for (let i = 0; i < 4; i++) rect(ctx, i % 2 ? C.cd : '#5c6474', sx - r * 0.6 + i * r * 0.4, sy - r * 0.5 - l * (0.5 + h2(i, 3) * 0.5), 1, l * (0.5 + h2(i, 3) * 0.5)); blit(ctx, rock(s, R(ang) % 12, sd), sx, sy);
    }, { hz: { x: o.x, half: r, at: d0 + 14 }, tick(w) {
      if (w.t <= d0) return; if (w.t === d0 + 1) sfx('djump'); vy = min(9.5, vy + 0.5); w.vy0 = vy; w.y += vy; w.x = clampX(z, w.x + (o.vx || 0)); ang += o.spin === undefined ? 0.3 : o.spin; w.hz.x = w.x;
      const gy = N.floorY(z, w.x, min(w.y, FLOOR - 2)), at = Object.assign({ hitSet: hs, kx: (o.vx || 0) * 0.5, ky: -2.4, stun: 26, srcX: w.x }, o.atk), hit = N.hit(w.x - r * 0.8, w.y - r, r * 1.6, r * 1.9, o.dmg, at);
      if (hit || w.y >= gy - r * 0.4) { w.gone = true; sfx(s ? 'heavy' : 'land'); fx.shake(1 + s * 1.5, 5); shatter(z, w.x, min(gy, w.y + (hit ? r * 0.4 : 0) + r * 0.4), s); }
    } }); v.vy0 = vy; if (!o.skill) v._sk = null; return v;
  }
  // down again: the board first
  function dive(p, q, z) {
    q.c = null; q.late = null; const d = p.face; sfx('dash'); p.vy = 8; const v = new N.Drive(p, 44, t => {
      p.vx = 0; p.vy = 8.4; p.pose = t < 4 ? ['tspin', 0] : ['tslam', 0]; q.kv = 0.2; board(q, { x: p.x, y: p.y - 6 - (t < 3 ? 4 : 0), a: t < 3 ? -30 : 4, yaw: 1 });
      if (p.onGround) { slam(p, z, d, 15 * p.dmgMul(), 34); return false; }
    }, () => { p.vx = 0; p.vy = 0; }); v._sk = null; z.shots.push(v);
    const w = show(z, p.x, p.y, 16, (ctx, sx, sy, t) => { const k = t / 16; for (let i = 0; i < 9; i++) rect(ctx, i % 3 ? C.c : C.cl, sx - 17 + i * 4.2, sy - 10 - (34 + h2(i, 3) * 40) * (1 - k), i % 2 ? 1 : 2, (26 + h2(i, 5) * 30) * (1 - k)); }, { on: p, while: () => p.state === 'cast', hz: { x: p.x, half: 34, at: 10 } }); w._sk = null;
  }
  // the board comes down on the floor with him on it
  function slam(p, z, d, dmg, half, atk) {
    const x = p.x, gy = N.floorY(z, x, p.y - 6); sfx('explode'); sfx('heavy'); fx.shake(7, 12); G.hitstop = max(G.hitstop, 3);
    N.hit(x - half, gy - 54, half * 2, 56, dmg, Object.assign({ kx: 0, ky: -5.4, stun: 36, heavy: true, launch: true, srcX: x }, atk));
    show(z, x, gy, 34, (ctx, sx, sy, t) => {
      const k = t / 34; ctx.globalAlpha = t > 22 ? 1 - (t - 22) / 12 : 1; TH.cracks(ctx, sx, sy, half * 1.9, c1(t / 6), C.ink, t < 18 ? C.c : C.cd);
      if (t < 4) { TH.star(ctx, sx, sy - 6, half * 0.4, half * 1.5, 9, 0.3, t < 2 ? C.w : C.cl); TH.star(ctx, sx, sy - 6, half * 0.3, half, 9, 0.5, t < 2 ? C.ink : C.w); }
      const r = half * (0.6 + out(k) * 1.5); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const h = (16 - i * 2) * (1 - k) * (t < 3 ? 1.6 : 1), X = sx + s * (r - i * 5); if (h < 1) continue; rect(ctx, C.ink, X - 2, sy - h - 1, 5, h + 1); rect(ctx, i < 2 ? C.w : i < 4 ? C.c : C.cd, X - 1, sy - h, 3, h); }
      for (const s of [-1, 1]) TH.puffs(ctx, sx + s * half * (0.75 + out(k) * 0.75), sy - 3, half * 0.62, k, ['#23272f', '#5c6474', '#aab2be'], { n: 7, rise: 6, flat: 0.42, seed: s + 3 });
    });
    for (let i = 0; i < 9; i++) N.part(x + (h2(i, 3) - 0.5) * half * 1.6, gy - 3, i % 3 ? '#8a92a0' : C.c, (h2(i, 5) - 0.5) * 6, -2.6 - h2(i, 7) * 3, 24, 2, 0.24);
  }
  // his keys while he hangs there
  function steer(p, q, f, z) {
    const c = q.c; c.t++; if (c.s === 'go') { ['jump', 'attack', 'dash'].forEach(k => I.consume(k)); ['skill', 'special'].forEach(k => { if (I.buffered(k, 6)) { q.late = k; I.consume(k); } }); return; }
    if (q.late) { I.lastHit[q.late] = SW.frame; q.late = null; }
    const busy = p.state === 'cast', o = foeB(p); if (busy) { I.consume('attack'); if (c.t > 4) I.consume('jump'); return; }
    c.n = (c.n || 0) + 1; c.down = I.held('down') && !I.buffered('skill', 9) && !I.buffered('special', 9) ? (c.down || 0) + 1 : 0;
    const wants = f && f.bot && ((c.n > 26 && o && abs(o.x - p.x) < 20) || c.n > 96);
    if (I.buffered('jump', 6) || c.down > 8 || wants) { I.consume('jump'); dive(p, q, z); return; }
    if (I.buffered('attack', 7)) { I.consume('attack'); if (q.cool <= 0) { q.cool = 19; q.kick = 12; q.st0 = 1; sfx('swing'); } }
    if (q.kick === 7) { const dx = o ? o.x + (o.vx || 0) * 9 - p.x : p.face * 20; sfx('heavy'); fx.shake(2, 4); stone(p, z, { x: p.x + p.face * 9, vx: SW.clamp(dx / 13, -4, 4), s: 0, dmg: 7 * p.dmgMul(), vy: 3 }); for (let i = 0; i < 5; i++) N.part(p.x + (h2(i, 3) - 0.5) * 26, CEIL + 3, '#8a92a0', (h2(i, 4) - 0.5) * 2, 0.6 + h2(i, 6), 16, 2, 0.2); }
  }
  // everything that goes on by itself, once a frame: the slope of the board, its lag, the turn, the passive, the ram
  function ride(p, q, f, g, z) {
    const s = p.state, up = !!(q.c && q.c.s !== 'dive'), v = abs(p.vx); if (q.cool > 0) q.cool--; if (q.kick > 0) q.kick--;
    q.k = up ? min(1, (q.k || 0) + 1 / 11) : max(0, (q.k || 0) - (q.kv || 0.125)); if (q.k <= 0 || up) q.kv = 0; if (s === 'ult' || s === 'awaken') q.k = 0;
    const lift = liftOf(p, q); q.L = up ? DECK : abs(lift - q.L) < 0.8 ? lift : q.L + (lift - q.L) * 0.45; if (p.onGround && !q.floor) q.land = 7; q.floor = p.onGround; if (q.land > 0) { q.land--; if (lift) q.L = min(q.L, DECK - [0, 1, 2, 3, 4, 4, 3][q.land]); } if (q.lift !== undefined && q.liftT >= q.t - 1) q.L = lerp(q.lift, q.L, 0.4);
    const want = s === 'jump' || s === 'fall' ? (up ? -v * 2.6 : SW.clamp(p.vy * 3.2, -20, 14)) : s === 'run' ? -min(1, v / 2) * 8 : -2 + sin(q.t * 0.06) * 2; q.tilt += (want - q.tilt) * 0.24; q.w = (q.w || 0) + (-p.vx * 1.5 - (q.w || 0)) * 0.22; q.sx = q.w * p.face;
    if (q.face !== p.face) { q.face = p.face; q.turn = s === 'attack' || s === 'cast' ? 9 : 0; } else q.turn++;
    if (f && f.sk && f.sk !== q.sk) { q.sk = f.sk; if (f.sk.n !== q.last && q.last !== undefined || q.last === undefined) { if (q.tr < 4) { q.tr++; if (q.tr === 4) N.pop(p, 'NEW LINE', C.o); } } q.last = f.sk.n; }
    if (p.modeT > 0 && s === 'dash' && riding(q)) { if (!q.ram) { q.ram = new Set(); sfx('charge'); } const m = 8 * p.dmgMul(); if (N.hit(p.x + (p.face > 0 ? -4 : -28), p.y - (up ? 0 : 34), 32, up ? 70 : 34, m, { hitSet: q.ram, kx: p.face * 3, ky: -2.6, stun: 24, srcX: p.x - p.face * 20 })) { burst(z, p.x + p.face * 24, p.y - 16, { r: 15, n: 8, cols: BO, chip: 'line' }); sfx('heavy'); fx.shake(3, 6); } } else q.ram = null;
    if (up && s !== 'cast' && v > 0.5 && q.t % 3 === 0) N.part(p.x - p.face * 16, CEIL + 2, q.t % 2 ? C.c : C.cl, -p.vx * 0.5, -0.4 - h2(q.t, 3), 12, 1, -0.06);
    if (q.away && (q.away.gone || (f && f.shots.indexOf(q.away) < 0))) q.away = null; void g;
  }
  const turnUp = (p, q) => { q.c = { s: 'go', t: 0, y0: p.y }; p.atk = null; p.enter('fall'); sfx('djump'); fx.ring(p.x, p.y - 14, C.c, 6, 30, 12); };
  const _up = P.update; P.update = function (g, z) {
    if (!mine(g)) return _up.apply(this, arguments);
    const p = this, q = st(p), f = TH.fOf(p); q.t++; if (q.c && p.onGround) { q.c = null; q.k = 0; } if (q.c && loose(p, f)) leave(p, q);
    if (q.c) steer(p, q, f, z);
    else if (p.awakeT > 1 && !p.onGround && riding(q) && (p.state === 'jump' || p.state === 'fall' || p.state === 'airatk') && I.buffered('jump', 6) && !I.held('attack') && !loose(p, f)) { I.consume('jump'); turnUp(p, q); }
    else if (f && f.bot && p.awakeT > 90 && !p.onGround && riding(q) && (p.state === 'jump' || p.state === 'fall') && p.vy > -3 && q.t > (q.again || 0) && !loose(p, f)) { const o = foeB(p), far = o ? abs(o.x - p.x) : 0; if (far > 44 && far < 260) { q.again = q.t + 300; turnUp(p, q); } }   // a bot goes up now and then; steer() brings it down again
    const r = _up.apply(this, arguments); if (p.dead) { q.c = null; q.k = 0; }
    if (q.c && loose(p, f)) leave(p, q);
    if (q.c) { const c = q.c; if (c.s === 'go' && c.t >= 11) { c.s = 'on'; c.t = 0; sfx('land'); fx.shake(2, 4); for (let i = 0; i < 8; i++) N.part(p.x + (h2(i, 3) - 0.5) * 40, CEIL + 2, i % 2 ? C.c : '#8a92a0', (h2(i, 5) - 0.5) * 2, 0.4 + h2(i, 6), 18, 2, 0.12); } p.y = c.s === 'go' ? lerp(c.y0, HANG, out(c.t / 11)) : HANG; p.vy = 0; p.onGround = false; p.airCombo = 0; p.airJumps = 0; p.airDash = false; p.wallT = 0; if (p.state === 'jump') p.enter('fall'); if (p.state === 'fall') { const w = ((I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0)) * p.speed(); p.vx += SW.clamp(w - p.vx, -0.3, 0.3); p.runT += abs(p.vx) * 0.5; } }
    ride(p, q, f, g, z); const L = fx.list; for (let i = L.length - 1; i >= 0 && i > L.length - 14; i--) { const e = L[i]; if (e && e.k === 'g' && !e.ten && (e.sheet === 'ten' || e.sheet === 'ten_aw')) { e.ten = 1; if (q.k > 0) e.life = 0; else e.y -= q.L; } }
    return r;
  };
  const _se = P.settle; if (_se) P.settle = function (z) { if (!mine(G)) return _se.apply(this, arguments); const q = st(this); q.t++; leave(this, q); const r = _se.apply(this, arguments); ride(this, q, null, G, z); return r; };
  const trait = {
    dmg: p => 1 + 0.06 * st(p).tr, spd: p => (riding(st(p)) ? 1 : 0.68),
    after(p, atk, r) { const q = st(p); if (r === 'hit' && q.tr) { q.tr = 0; q.last = undefined; } if (r === 'hit') leave(p, q); }
  };

  // ================= what the tricks leave in the air =================
  const LIGHTS = ['#063842', C.cd, C.c, C.cl, C.w], FIRE = ['#4a1a04', C.od, C.o, C.ol, C.w];
  // the way something flew: a ribbon through its last places, thin at the far end
  const ribbon = (ctx, L, w, cols) => { const n = L.length, zx = cm.x, zy = cm.y; if (n < 2) return; for (let c = 0; c < cols.length; c++) for (let i = 1; i < n; i++) { const q = w * (i / n) * (1 - c / cols.length); if (q >= 0.7) TH.line(ctx, L[i - 1][0] - zx, L[i - 1][1] - zy, L[i][0] - zx, L[i][1] - zy, max(1, R(q)), [cols[c]]); } };
  const keep = (L, x, y, n) => { L.push([x, y]); if (L.length > n) L.shift(); };
  // a wall of light along a line of points [x, y, how far it reaches back x], from f to t of its length: the ridden edge bright, struts and rows behind it
  function wall(ctx, L, f, t, a, hot) {
    const zx = cm.x, zy = cm.y, n = L.length - 1, i0 = R(n * c1(f)), i1 = R(n * c1(t)), a0 = ctx.globalAlpha; if (i1 <= i0) return;
    ctx.globalAlpha = a0 * a * 0.42; for (let i = i0; i <= i1; i++) { const q = L[i]; if (q[2] === undefined) continue; const x = min(q[0], q[2]) - zx, w = abs(q[2] - q[0]); rect(ctx, i % 3 ? '#07323c' : C.cd, x, q[1] - zy, w, 2); } ctx.globalAlpha = a0 * a * 0.8;
    for (let i = i0; i <= i1; i += 4) { const q = L[i]; if (q[2] === undefined) continue; rect(ctx, C.c, min(q[0], q[2]) - zx, q[1] - zy, abs(q[2] - q[0]), 1); }
    ctx.globalAlpha = a0 * a; const cols = hot ? FIRE : LIGHTS; for (let c = 0; c < cols.length; c++) { const w = [9, 7, 5, 3, 1][c]; for (let i = i0 + 1; i <= i1; i++) TH.line(ctx, L[i - 1][0] - zx, L[i - 1][1] - zy, L[i][0] - zx, L[i][1] - zy, w, [cols[c]]); }
    ctx.globalAlpha = a0;
  }
  // the same for a loop: the ridden edge inside, struts out to a thin rim
  function track(ctx, L, f, t, a) {
    const n = L.length - 1, i0 = R(n * c1(f)), i1 = R(n * c1(t)), a0 = ctx.globalAlpha; if (i1 <= i0) return; const zx = cm.x, zy = cm.y, N1 = i => { const p = L[max(0, i - 1)], q = L[min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }, sd = L.side || 1;
    for (let pass = 0; pass < 2; pass++) for (let i = i0; i < i1; i++) { const m = N1(i), k = N1(i + 1), r = 10; ctx.globalAlpha = a0 * a * (pass ? 0.95 : 0.55); if (pass) { TH.line(ctx, L[i][0] + m[0] * r * sd - zx, L[i][1] + m[1] * r * sd - zy, L[i + 1][0] + k[0] * r * sd - zx, L[i + 1][1] + k[1] * r * sd - zy, 1, [C.c]); if (i % 3 === 0) TH.line(ctx, L[i][0] - zx, L[i][1] - zy, L[i][0] + m[0] * r * sd - zx, L[i][1] + m[1] * r * sd - zy, i % 6 ? 1 : 2, [i % 6 ? C.cd : C.c]); } else TH.line(ctx, L[i][0] + m[0] * 5 * sd - zx, L[i][1] + m[1] * 5 * sd - zy, L[i + 1][0] + k[0] * 5 * sd - zx, L[i + 1][1] + k[1] * 5 * sd - zy, 10, ['#07323c']); }
    ctx.globalAlpha = a0; wall(ctx, L.map(q => [q[0], q[1]]), f, t, a);
  }
  // sparks off an edge: a fan of short lines, thrown back along the way he came
  function fan(ctx, x, y, d, t, n, len, up) { for (let i = 0; i < n; i++) { const a = PI + (h2(i, t) - 0.5) * 1.1 + (up ? -0.35 : 0.35) * (0.3 + h2(i, t + 3)), r0 = 4 + h2(i, t + 5) * len * 0.5, l = len * (0.3 + h2(i, t + 7) * 0.7), X = x + d * cos(a) * -1 * -r0, Y = y - sin(a) * r0 * (up ? 1 : -1); TH.line(ctx, X, Y, X + d * cos(a) * l, Y - sin(a) * l * (up ? 1 : -1), i % 4 ? 1 : 2, i % 3 ? [C.o] : [C.ol]); if (i % 3 === 0) rect(ctx, C.w, X + d * cos(a) * l, Y - sin(a) * l * (up ? 1 : -1), 2, 2); } }
  // the rail goes off behind him: sparks straight up, tongues of different height round a white heart
  function geyser(ctx, x, y, k, sd) {
    const H = 66 * out(k * 2.4) * (1 - inn(c1((k - 0.4) / 0.6))); if (H < 3) return; const T = [C.ink, C.od, C.o, C.ol, C.w];
    for (let j = 0; j < 5; j++) for (let i = -4; i <= 4; i++) { const h = H * (1 - abs(i) * 0.15) * (0.5 + h2(i + 9, sd + 2) * 0.6) * (1 - j * 0.17) + (j ? 0 : 2), w = [6, 4, 3, 2, 1][j]; if (h > 2 && (j < 4 || abs(i) < 3)) rect(ctx, T[j], x + i * 3.2 - w / 2, y - h, w, h); }
    for (let i = 0; i < 9; i++) { const u = (h2(i, sd) + k * 1.4) % 1; rect(ctx, i % 3 ? C.ol : C.w, x + (h2(i, sd + 4) - 0.5) * 34 * (0.4 + u), y - H * (0.4 + u * 0.9), i % 2 ? 1 : 2, 4); }
  }
  // a column of the dead pylon comes out of the floor, light in its seam
  const pylon = (i, white) => sc('tenpylon' + i, 44, 84, 22, 78, S => {
    S.rotate([-0.12, 0.1, -0.05][i]); const h = [58, 66, 52][i]; S.group(PLATE, { sm: 0, sd: 3 + i * 5 }, () => S.slab([[-10, 6], [-9, -h + 8], [-3, -h], [4, -h + 6], [9, -h + 3], [11, 6]], 3, 7)); S.group(TOPS, { z: 9, sm: 0, sd: 7 + i }, () => S.slab([[-10, 6], [-9, -h + 8], [-4, -h + 3], [-4, 6]], 2, 3));
    [0.3, 0.55, 0.8].forEach((u, k) => S.ln([[-9, -h * u], [10, -h * u - 1 + k]], '#23272f', 1, { on: true })); S.ln([[2, 0], [3, -h * 0.35], [1, -h * 0.6], [3, -h * 0.86]], C.cd, 4, { on: true }); S.ln([[2, 0], [3, -h * 0.35], [1, -h * 0.6], [3, -h * 0.86]], C.c, 2, { on: true }); S.ln([[2, -4], [3, -h * 0.35], [1, -h * 0.6]], C.w, 1, { on: true }); S.ln([[-6, -h * 0.42], [1, -h * 0.5]], C.c, 1, { on: true });
  }, white ? { mono: C.w } : { edge: C.ink });
  function pillar(z, x, gy, delay, dmg, kx) {
    const i = R(abs(x)) % 3, hs = new Set(); show(z, x, gy, delay + 40, (ctx, sx, sy, t) => {
      const s = t - delay; if (s < 0) { ctx.globalAlpha = 0.8; const w = 11 * t / max(1, delay); rect(ctx, C.c, sx - w, sy - 1, w * 2, 1); return; } const u = s < 5 ? out(s / 5) : s < 24 ? 1 : 1 - inn((s - 24) / 16); if (u <= 0.02) return;
      ctx.save(); ctx.beginPath(); ctx.rect(sx - 30, sy - 96, 60, 97); ctx.clip(); blit(ctx, pylon(i, s < 3), sx, sy + 72 * (1 - u) + 2, i % 2 ? -1 : 1); ctx.restore();
      if (s < 16) TH.puffs(ctx, sx, sy - 3, 17, s / 16, ['#23272f', '#5c6474', '#aab2be'], { n: 7, rise: 7, flat: 0.4, seed: i }); for (let k = 0; k < 5; k++) if (s < 14) rect(ctx, k % 2 ? C.c : C.ol, sx + (h2(k, 3) - 0.5) * 26, sy - s * (3 + h2(k, 5) * 3), 1, 5);
    }, { hz: { x, half: 15, at: delay + 1 }, tick(v) { if (v.t === delay + 1) { sfx('heavy'); fx.shake(3, 6); } if (v.t >= delay + 1 && v.t <= delay + 4) N.hit(x - 14, gy - 64, 28, 66, dmg, { hitSet: hs, kx: kx || 0, ky: -5, stun: 30, heavy: true, srcX: x - (kx || 1) * 10 }); } });
  }

  // ================= the tricks =================
  function kickflip(p, z, dmg) {   // the board flips out from under him and hits twice
    const q = st(p), d = p.face, aw = p.awakeT > 0, o = foeB(p), hs = [new Set(), new Set()], L = [], up = topOf(p), x0 = p.x; sfx('swing');
    const tx = up ? (o ? clampX(z, x0 + SW.clamp(o.x - x0, -100, 100)) : x0 + d * 30) : 0, ty = up ? (o ? SW.clamp(o.y - 17, CEIL + 34, FLOOR - 12) : FLOOR - 14) : 0, aim = !up && o && abs(o.x - x0) < 110 ? SW.clamp(o.y - 18 - (p.y - 17), -48, 44) : 0; if (!up && p.onGround) { p.vy = -2.8; p.onGround = false; }
    const at = t => { if (up) { const u = t <= 8 ? inn(t / 8) * 0.6 + 0.4 * t / 8 : t < 14 ? 1 : 1 - ease((t - 14) / 9), b = sin(c1((t - 8) / 6) * PI) * 7; return [lerp(x0, tx, u), lerp(CEIL + 9, ty, u) - b]; } const u = sin(PI * min(1, t / 15)); return [p.x + d * 47 * u, p.y - 9 - 12 * u + aim * u]; };
    z.shots.push(new N.Drive(p, up ? 24 : 17, t => {
      const [X, Y] = at(t); p.vx = up ? 0 : d * 0.7; if (up) { p.vy = 0; q.hop = sin(PI * min(1, t / 23)) * 9; q.hopT = q.t; } p.pose = t < (up ? 20 : 12) ? ['tflip', 0] : ['tflip', 1]; keep(L, X, Y, 7); board(q, { x: X, y: Y, a: up ? sin(t) * 6 : -4, roll: t * 2, front: true });
      const k = up ? [8, 13].indexOf(t) : [4, 5, 10, 11].indexOf(t) >> 1; if (k >= 0 && N.hit(X - 21, Y - 14, 42, 28, dmg * (k ? 1.15 : 0.9), { hitSet: hs[k], kx: k ? d * 2.6 : d * 0.3, ky: k ? -3 : -0.8, stun: k ? 28 : 22, heavy: !!k, srcX: x0 })) { sfx(k ? 'heavy' : 'land'); burst(z, X + d * 6, Y, { r: k ? 19 : 14, n: 8, cols: k ? BO : BCY, chip: 'line' }); fx.shake(k ? 4 : 2, 6); }
      if (aw && t === (up ? 13 : 9)) echo(z, X, Y, d, dmg * 0.4);
    }));
    show(z, x0, p.y, up ? 26 : 19, (ctx, sx, sy, t) => { const [X, Y] = L.length ? L[L.length - 1] : [x0, p.y - 9], bx = X - cm.x, by = Y - cm.y; ribbon(ctx, L, 13, [C.cd, C.c, C.cl]); for (let i = 0; i < 2; i++) { const a = t * 0.8 + i * PI; TH.arc(ctx, bx, by, 17, a, a + 1.9, 5, i ? [C.cd, C.c, C.w] : [C.od, C.o, C.w], d, 0.72); } }, { while: () => p.state === 'cast' });
  }
  // a board of nothing but light flies on
  function echo(z, x, y, d, dmg) {
    const hs = new Set(), L = []; show(z, x, y, 24, (ctx, sx, sy, t) => { ctx.globalAlpha = 1 - ease((t - 16) / 8); ribbon(ctx, L, 12, [C.cd, C.c, C.cl]); brd(ctx, sx, sy, d, 0, t * 2, 1, true); }, { hurts: true, tick(v) { v.x += d * 9; keep(L, v.x, v.y, 7); if (N.hit(v.x - 20, v.y - 13, 40, 26, dmg, { hitSet: hs, kx: d * 3, ky: -2.6, stun: 26, srcX: v.x - d * 20 })) { sfx('perfect'); burst(z, v.x, v.y, { r: 17, n: 9, cols: BCY, chip: 'line' }); } } });
  }
  function popUp(p, z, dmg) {   // the tail goes down, the nose comes up under a chin, and he goes with it
    const q = st(p), d = p.face, aw = p.awakeT > 0, hs = new Set(), x0 = p.x, o = foeB(p);
    if (topOf(p)) {   // he stamps on the ceiling, and pieces of it come down
      const cx = o ? clampX(z, x0 + SW.clamp(o.x + (o.vx || 0) * 10 - x0, -150, 150)) : x0 + d * 50; z.shots.push(new N.Drive(p, 20, t => { p.vx = 0; p.vy = 0; q.hop = t < 5 ? t * 2.6 : max(0, 13 - (t - 5) * 7); q.hopT = q.t; p.pose = ['tpop', t < 6 ? 0 : 1]; if (t === 6) { sfx('explode'); fx.shake(6, 10); [[0, 1, 5], [-30, 0, 0], [31, 0, 9]].forEach(([dx, s, dl], i) => stone(p, z, { x: clampX(z, cx + dx), s: s + (aw && i === 0 ? 1 : 0), dmg: dmg * (i ? 0.62 : 0.85), delay: dl, vy: 3, skill: 1, atk: { ky: -4, stun: 30, heavy: true } })); for (let i = 0; i < 12; i++) N.part(p.x + (h2(i, 3) - 0.5) * 70, CEIL + 3, i % 3 ? '#8a92a0' : C.c, (h2(i, 5) - 0.5) * 3, h2(i, 7) * 2, 20, 2, 0.2); } }));
      show(z, x0, CEIL, 24, (ctx, sx, sy, t) => { if (t < 6) return; ctx.scale(1, -1); TH.cracks(ctx, sx, -sy, 84, c1((t - 6) / 5), C.ink, C.c); if (t < 9) TH.star(ctx, sx, -sy - 4, 9, 30, 8, 0.2, C.w); }); return;
    }
    const gy = N.floorY(z, x0, p.y - 4), low = p.onGround; sfx('charge');
    z.shots.push(new N.Drive(p, 19, t => {
      p.vx = t < 3 ? 0 : d * 0.9; p.pose = ['tpop', t < 3 ? 0 : 1]; const K = swing([[0, 0, 0, 0], [2, -5, 3, 20], [3, 10, -13, -62], [5, 15, -24, -86], [10, 13, -24, -84], [16, 3, -4, -30], [19, 0, 0, -16]], t); board(q, { x: p.x + d * K[0], y: p.y - 9 + K[1], a: K[2], front: t > 2 && t < 12 });
      if (t === 3) { p.vy = -7.4; p.onGround = false; sfx('swing'); sfx('heavy'); fx.shake(5, 8); if (low) { for (let i = 0; i < 9; i++) N.part(x0 - d * 12 + (h2(i, 3) - 0.5) * 16, gy - 2, i % 3 ? '#8a92a0' : C.c, -d * h2(i, 5) * 3, -1.4 - h2(i, 7) * 3, 22, 2, 0.24); if (aw) [36, 70, 104].forEach((dx, i) => pillar(z, clampX(z, x0 + d * dx), gy, 3 + i * 4, dmg * 0.32, d * 0.8)); } }
      if (t >= 3 && t <= 8 && N.hit(p.x + (d > 0 ? -6 : -46), p.y - 60, 52, 62, dmg, { hitSet: hs, kx: d * 1.1, ky: -7.6, stun: 44, heavy: true, launch: true, srcX: x0 })) { burst(z, p.x + d * 24, p.y - 38, { r: 22, n: 10, cols: BCY, chip: 'line', up: 14 }); sfx('perfect'); }
    }));
    show(z, x0, gy, 22, (ctx, sx, sy, t) => { if (low) { TH.cracks(ctx, sx - d * 12, sy, 40, c1((t - 2) / 4), C.ink, C.c); if (t > 2 && t < 6) TH.star(ctx, sx - d * 14, sy - 2, 5, 18, 7, 0.4, C.w); } const u = c1((t - 3) / 5), k = 1 - ease((t - 8) / 12); if (t < 3 || k <= 0) return; TH.arc(ctx, sx + d * 2, sy - 32, 38, 1.25, lerp(1, -1.7, out(u)), 17 * k, ['#063842', C.cd, C.c, C.cl, C.w], d, 1.15); });
  }
  function grind(p, z, dmg) {   // a rail of sparks, and he is on it, and through you
    const q = st(p), aw = p.awakeT > 0, up = topOf(p), o = foeB(p); if (up && o && abs(o.x - p.x) > 14) p.face = o.x > p.x ? 1 : -1; const d = p.face, x0 = p.x, gy = up ? CEIL : N.floorY(z, x0, p.y - 4), D = SW.clamp(o && (o.x - x0) * d > -20 ? abs(o.x - x0) + 74 : 170, 150, up ? 250 : 270), x1 = clampX(z, x0 + d * D), V0 = 10.5, T = max(6, Math.ceil(abs(x1 - x0) / V0)), hs = new Set(), RH = 11, ry = up ? CEIL + 3 : gy - RH, low = p.y; let tc = -1, xc = 0;
    const was = []; sfx('dash'); sfx('charge');
    z.shots.push(new N.Drive(p, T + 7, t => {
      const on = t <= T; p.x = on ? lerp(x0, x1, t / T) : clampX(z, p.x + d * 1.6); p.vx = on ? 0 : d * 1.4; p.vy = 0; if (!up) { p.y = on ? low : p.y; } p.pose = on ? ['tgrind', (t >> 1) % 2] : ['tflip', 1]; q.lift = on && !up ? DECK + RH : undefined; q.liftT = q.t; if (on) p.iframes = max(p.iframes, 2); was.push(p.x); if (on && t % 2 === 0) { fx.ghost(p.sheet(), 'tgrind', 0, p.x, p.y, d < 0); sfx('zap'); }
      if (up) { const x6 = was[t - 5]; if (x6 !== undefined && on) for (const [w, m] of [[hs, 1]]) if (N.hit(x6 - 15, CEIL + 12, 30, FLOOR - CEIL - 12, dmg * m, { hitSet: w, kx: d * 1.4, ky: -2.6, stun: 32, heavy: true, srcX: x6 - d * 20 })) { tc = t; xc = x6; burst(z, o ? o.x : x6, o ? o.y - 18 : FLOOR - 18, { r: 21, n: 10, cols: BO, chip: 'line' }); sfx('heavy'); fx.shake(5, 8); } }
      else if (on && N.hit(p.x - 17, p.y - 48, 34, 50, dmg, { hitSet: hs, kx: d * 1.2, ky: -3.4, stun: 36, heavy: true, srcX: p.x - d * 30 })) { tc = t; xc = p.x; burst(z, p.x + d * 8, p.y - 20, { r: 24, n: 11, cols: BO, chip: 'line' }); sfx('heavy'); fx.shake(6, 9); G.hitstop = max(G.hitstop, 4); }
      if (tc >= 0 && (t === tc + 4 || t === tc + 8)) N.hit(xc - 34, FLOOR - 66 + (up ? 0 : low - FLOOR), 68, 68, dmg * 0.24, { kx: d * 0.6, ky: -1.6, stun: 22, srcX: xc - d * 20 });
    }, () => { p.vx = d * 1.2; }));
    if (aw) for (let i = 0; i < 5; i++) { const X = lerp(x0, x1, 0.1 + i * 0.2), dl = R(T * (0.1 + i * 0.2)) + 8; TH.later(z, dl, () => { if (p.dead) return; sfx('explode'); const Y = up ? FLOOR - 16 : gy - 14; burst(z, X, Y, { r: 21, n: 9, cols: i % 2 ? BO : BCY }); show(z, X, up ? FLOOR : gy, 20, (ctx, sx, sy, t) => { const k = t / 20; geyser(ctx, sx, sy, k, i); TH.puffs(ctx, sx, sy - 4, 20, k, ['#4a1a04', C.od, C.ol], { n: 7, rise: 9, flat: 0.5 }); }); N.hit(X - 21, Y - 40, 42, 56, dmg * 0.2, { kx: d * 0.4, ky: -3, stun: 24, srcX: X - d * 10 }); }); }
    show(z, x0, ry, T + 34, (ctx, sx, sy, t) => {
      const zx = cm.x, hx = lerp(x0, x1, min(1, t / T)), front = min(D + 14, abs(hx - x0) + 52 * min(1, t / 2)), cool = t - T; for (let s = 0; s < front; s += 6) {
        const X = x0 + d * s - zx, b = c1((abs(hx - x0) - s) / 120) + c1(cool / 16), dr = cool > 6 ? (cool - 6) * (0.4 + h2(s, 3) * 0.9) : 0, Y = sy + (up ? 1 : 1) * dr * dr * 0.09; if (cool > 12 + h2(s, 7) * 20 || (up ? Y > sy + 60 : Y > sy + RH)) continue; const c = b < 0.25 ? 4 : b < 0.6 ? 3 : b < 1.1 ? 2 : 1, X0 = d > 0 ? X : X - 6; rect(ctx, C.ink, X0, Y - 2, 6, 5); rect(ctx, FIRE[max(0, c - 1)], X0, Y - 1, 6, 3); rect(ctx, FIRE[c], X0, Y - 1, 6, 1); if (!up && s % 30 === 0 && cool < 10) { rect(ctx, C.ink, X0 + 1, sy + 2, 4, RH - 1); rect(ctx, FIRE[c - 1], X0 + 2, sy + 2, 2, RH - 2); } }
      if (cool <= 0) { const X = hx - zx; fan(ctx, X - d * 8, up ? sy + 2 : sy - 2, d, t, 22, 46, !up); fan(ctx, X - d * 14, sy, d, t + 40, 10, 26, !!up); TH.star(ctx, X - d * 10, sy, 5, 15 + (t % 2) * 6, 8, t, C.ol); TH.star(ctx, X - d * 10, sy, 3, 9, 8, t + 0.3, C.w); }
      if (up) for (let i = 0; i < was.length; i++) { const a = t - i - 1, X = was[i] - zx; if (a < 0 || a > 26 || i > T) continue; for (let k = 0; k < 4; k++) { const Y = sy + 6 + a * (6.5 + h2(i, k) * 3.4), w = 1 + (k === 0 ? 1 : 0); if (Y > FLOOR - cm.y) { rect(ctx, C.o, X + (h2(i, k + 9) - 0.5) * 20, FLOOR - cm.y - 1 - (a % 4), 3, 1); continue; } rect(ctx, k % 3 ? C.o : C.ol, X + (h2(i, k + 5) - 0.5) * 16, Y, w, 9 + h2(i, k) * 9); rect(ctx, C.w, X + (h2(i, k + 5) - 0.5) * 16, Y + 8, w, 3); } }
    }, { hurts: true });
  }
  // a spinning or turned body: rot (steps of a quarter) and mirrors, its middle at x, y in the world
  const whirl = (q, x, y, rot, mx, my) => { q.sp = { n: q.t, x, y, rot, mx: mx || 1, my: my || 1 }; }, quart = a => { const s = ((a / 90) % 1 + 1) % 1; return abs(s - 0.5) < 0.17 ? (floor(a / 90) + 0.5) * 90 : R(a / 90) * 90; };
  function marker(ctx, x, y, k, t) { const w = lerp(46, 26, k); for (const s of [-1, 1]) { rect(ctx, C.ink, x + s * w - (s > 0 ? 9 : 1), y - 6, 10, 6); rect(ctx, C.o, x + s * w - (s > 0 ? 8 : 0), y - 2, 8, 2); rect(ctx, C.o, x + s * w - (s > 0 ? 2 : 0), y - 6, 2, 6); } if (t % 4 < 3) rect(ctx, C.ol, x - w * 0.5, y - 1, w, 1); TH.oval(ctx, x, y - 1, w * 0.8, 4, C.od, 1, { sk: 4, a: t * 0.1 }); }
  function dropIn(p, z, dmg) {   // up the edge of the world, over the top, and down on somebody's head
    if (topOf(p)) return loop(p, z, dmg);
    const q = st(p), d = p.face, aw = p.awakeT > 0, x0 = p.x, gy = N.floorY(z, x0, p.y - 4), room = d > 0 ? x0 - 18 : z.pw - 18 - x0, rx = SW.clamp(room - 6, 16, 70), rh = 74, cx = x0 - d * 4, lip = [cx - d * rx, gy - rh], L = []; let tx = x0 + d * 110, o = foeB(p), sy0 = 0; for (let i = 0; i <= 30; i++) { const a = i / 30 * PI / 2; L.push([cx - d * rx * sin(a), gy - rh + rh * cos(a), lip[0] - d * 13]); }
    const look = () => { o = foeB(p); if (o) tx = clampX(z, x0 + d * SW.clamp((o.x + (o.vx || 0) * 7 - x0) * d, 24, 250)); }, UP = 13, HAND = 18, HIT = 30; look(); sfx('charge');
    z.shots.push(new N.Drive(p, HIT + 9, t => {
      p.vx = 0; p.vy = 0; if (t < 4) { p.pose = ['tclimb', 0]; return; }
      if (t <= UP) { const u = ease((t - 4) / (UP - 4)), a = u * PI / 2, bx = cx - d * rx * sin(a), by = gy - rh + rh * cos(a), X = bx + d * sin(a) * 19, Y = by - cos(a) * 19; p.pose = ['tclimb', 0]; p.x = clampX(z, X); p.y = min(gy, Y + 16); p.onGround = false; whirl(q, X, Y, d * quart(a / RAD) * RAD, -1, 1); if (t % 3 === 0) sfx('land'); }
      else if (t <= HAND) { if (t === UP + 1) sfx('djump'); look(); p.pose = ['tplant', 0]; p.x = clampX(z, lip[0] + d * 2); p.y = lip[1] - 4; p.iframes = max(p.iframes, 2); whirl(q, lip[0] + d * 2, lip[1] - 21, 0, 1, -1); sy0 = lip[1] - 21; }
      else if (t < HIT) { const u = (t - HAND) / (HIT - HAND), X = lerp(lip[0] + d * 2, tx, u), Y = lerp(sy0, gy - 18, u * u * 0.4 + u * 0.6) - sin(PI * u) * 30; p.pose = t < HIT - 3 ? ['tspin', 0] : ['tslam', 0]; p.x = clampX(z, X); p.y = min(gy - 1, Y + 16); p.iframes = max(p.iframes, 2); if (t < HIT - 3) whirl(q, X, Y, d * R(u * 6.4) * PI / 2, 1, -1); if (t % 4 === 0) sfx('swing'); }
      else if (t === HIT) { p.x = tx; p.y = gy; p.onGround = true; p.pose = ['tslam', 1]; slam(p, z, d, dmg, 40, { kx: 0, ky: -6 }); if (aw) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) pillar(z, clampX(z, tx + s * (50 + i * 32)), gy, 3 + i * 4, dmg * 0.34, s * 1.4); }
      else p.pose = ['tslam', 1];
    }, () => { p.y = min(p.y, gy); }));
    show(z, x0, gy, HIT + 14, (ctx, sx, sy, t) => { const a = t < HAND + 4 ? 1 : 1 - (t - HAND - 4) / 18; if (a > 0) { wall(ctx, L, 0, (t + 2) / 9, a); if (t > 7) { const X = lip[0] - cm.x, Y = lip[1] - cm.y; ctx.globalAlpha = a; rect(ctx, C.ink, X - d * 6 - 9, Y - 4, 18, 7); rect(ctx, C.o, X - d * 6 - 8, Y - 3, 16, 5); rect(ctx, C.ol, X - d * 6 - 8, Y - 3, 16, 2); rect(ctx, C.w, X - d * 6 - 8, Y - 3, 16, 1); } } });
    const m = show(z, tx, gy, HIT, (ctx, sx, sy, t) => { if (t > 7) marker(ctx, sx, sy, c1((t - 7) / (HIT - 7)), t); }, { hz: { x: tx, half: 40, at: HIT }, tick(v) { v.x = v.hz.x = tx; }, while: () => p.state === 'cast' }); void m;
  }
  function loop(p, z, dmg) {   // from the ceiling: all the way round, through whoever stands at the bottom
    const q = st(p), d = p.face, aw = p.awakeT > 0, o = foeB(p), x0 = p.x, tx = o ? clampX(z, x0 + SW.clamp(o.x + (o.vx || 0) * 8 - x0, -170, 170)) : x0 + d * 40, r = (FLOOR - CEIL) / 2, my = CEIL + r, T0 = 4, T1 = 26, hs = new Set(), cen = a => lerp(x0, tx, ease(a / PI)), L = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 2; L.push([cen(a) + d * r * sin(a), my - r * cos(a)]); } L.side = d; sfx('charge');
    z.shots.push(new N.Drive(p, T1 + 4, t => {
      p.vx = 0; p.vy = 0; if (t <= T0) { p.pose = ['tclimb', 0]; q.hop = 0; return; } const a = ease(c1((t - T0) / (T1 - T0))) * PI * 2, X = cen(a) + d * (r - 19) * sin(a), Y = my - (r - 19) * cos(a); if (t > T1) { p.pose = ['tclimb', 0]; p.x = clampX(z, tx); return; }
      p.pose = ['tclimb', 0]; p.x = clampX(z, X); p.y = Y + 16; p.iframes = max(p.iframes, 2); whirl(q, X, Y, d * quart(a / RAD) * RAD, 1, -1); if (t % 4 === 0) sfx('swing');
      if (a > PI * 0.72 && a < PI * 1.3 && N.hit(p.x - 32, FLOOR - 58, 64, 60, dmg, { hitSet: hs, kx: -d * 2.4, ky: -6, stun: 40, heavy: true, launch: true, srcX: p.x + d * 30 })) { sfx('explode'); sfx('heavy'); fx.shake(7, 12); G.hitstop = max(G.hitstop, 5); burst(z, o ? o.x : p.x, FLOOR - 22, { r: 28, n: 12, cols: BCY, chip: 'line' }); if (aw) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) pillar(z, clampX(z, tx + s * (46 + i * 32)), FLOOR, 3 + i * 4, dmg * 0.34, s * 1.4); }
    }, () => { p.y = HANG; if (p.awakeT > 1 && !q.c) q.c = { s: 'on', t: 5 }; }));
    show(z, x0, my, T1 + 16, (ctx, sx, sy, t) => { const a = c1((t - T0) / (T1 - T0)); track(ctx, L, t > T1 - 8 ? (t - T1 + 8) / 24 : 0, ease(c1((t + 5) / (T1 - 2))), t > T1 ? 1 - (t - T1) / 16 : 1); void a; }, { hz: { x: tx, half: 34, at: 15 } });
  }
  function boardOut(p, z, dmg) {   // the board flies a wide curve across the ring and comes home; until then he is on foot
    const q = st(p), d = p.face, aw = p.awakeT > 0, o = foeB(p), top = topOf(p), x0 = p.x, y0 = top ? CEIL + 10 : p.y - 9, D = SW.clamp(o && (o.x - x0) * d > -30 ? abs(o.x - x0) + 48 : 230, 170, 340), xF = SW.clamp(x0 + d * D, 6, z.pw - 6), my = o ? SW.clamp(o.y - 20, 150, FLOOR - 21) : FLOOR - 21; if (top) { leave(p, q); }
    const T = 25, B = 27; sfx('swing');
    const fly = (lag, wide, lit, m) => {
      const hs = [new Set(), new Set()], L = [], sk = TH.fOf(p) && TH.fOf(p).sk; let n = 0;
      const v = show(z, x0, y0, 140, (ctx, sx, sy, t, w) => { if (n < 1) return; if (lit) ctx.globalAlpha = 0.9; ribbon(ctx, L, lit ? 8 : 13, lit ? [C.cd, C.c, C.cl] : [C.od, C.o, C.ol]); if (!lit) for (let i = 0; i < 2; i++) { const a = n * 0.9 + i * PI; TH.arc(ctx, sx, sy + 1, 23, a, a + 1.7, 5, i ? [C.cd, C.c, C.w] : [C.od, C.o, C.w], w.dir, 0.3); } const y = cos(n * 0.9); brd(ctx, sx, sy, w.dir, 0, sin(n * 0.21) * 1.2, abs(y) < 0.25 ? 0.3 : y, lit); }, { hurts: true, tick(w) {
        if (w.t <= lag) { w.x = p.x; return; } n++; const f = TH.fOf(p); w.dir = d; if (p.dead) { w.gone = true; return; } if (!lit && !w.home && f && f.sk !== sk && p.state === 'cast') w.home = 1;
        if (w.home) { w.x = lerp(w.x, p.x, 0.5); w.y = lerp(w.y, p.y - 9, 0.5); if (++w.home > 6 || abs(w.x - p.x) < 9) back(w); keep(L, w.x, w.y, 9); return; }
        const s = n <= T ? 0 : 1, u = s ? c1((n - T) / B) : n / T, a = s ? PI + u * PI : ease(u) * PI; w.x = s ? lerp(xF, p.x, inn(u) * 0.55 + u * 0.45) : lerp(x0, xF, (1 - cos(a)) / 2); const base = s ? lerp(my, p.y - 9, inn(u)) : lerp(y0, my, out(u * 1.3)); w.y = min(FLOOR - 5, base + sin(a) * 14 * wide); keep(L, w.x, w.y, 13); if (n % 5 === 0 && !lit) sfx('swing');
        if (N.hit(w.x - 21, w.y - 14, 42, 28, dmg * m * (s ? 0.54 : 0.46), { hitSet: hs[s], kx: s ? -d * 3 : d * 1.2, ky: s ? -4.4 : -1.8, stun: s ? 34 : 38, heavy: true, srcX: w.x - (s ? -d : d) * 20 })) { sfx('heavy'); fx.shake(4, 7); burst(z, w.x, w.y, { r: 21, n: 10, cols: lit ? BCY : BO, chip: 'line' }); }
        if (s && u >= 1) back(w);
      } }); v.dir = d; return v;
    };
    const back = w => { w.gone = true; if (q.away === w) { q.away = null; q.L = 0; sfx('land'); if (!p.dead) { fx.dust(p.x, p.y, 5); fx.ring(p.x, p.y - 6, C.c, 6, 26, 10); } } };
    z.shots.push(new N.Drive(p, 15, t => { p.vx = 0; p.pose = ['tthrow', t < 3 ? 0 : t < 9 ? 1 : 2]; if (t === 3) { q.away = fly(0, 1, false, 1); sfx('dash'); burst(z, p.x + d * 14, p.y - 12, { r: 15, n: 7, cols: BO, chip: 'line' }); if (aw) { fly(6, 1.9, true, 0.13); fly(12, 2.6, true, 0.13); } } }));
  }
  function fin(p, z, d) {   // the last of the J blows: the whole board, held by its tail
    const x = p.x + p.face * 40, gy = N.floorY(z, x, p.y - 8); sfx('heavy'); fx.shake(5, 8); burst(z, x, gy - 12, { r: 22, n: 10, cols: BCY, chip: 'line' });
    show(z, x, gy, 24, (ctx, sx, sy, t) => { TH.cracks(ctx, sx, sy, 46, c1(t / 5), C.ink, t < 14 ? C.c : C.cd); TH.puffs(ctx, sx, sy - 3, 26, t / 24, ['#23272f', '#5c6474', '#aab2be'], { n: 8, rise: 6, flat: 0.4 }); }); N.hit(x - 26, gy - 46, 52, 48, d, { kx: p.face * 5, ky: -3.4, stun: 30, heavy: true, srcX: p.x });
  }

  // ================= The Underside =================
  // 0-36 he pulls the goggles down and stamps on the tail. 36-46 the whole picture rolls over. 46-112 what was the sky is the ground: he grinds the rail on
  // the belly of the hanging city from end to end, and its loose stones fall "up" at the enemy. 112-124 the piece he rode comes off, and the picture rolls
  // back. 150 it lands. Everything between is painted over the finished frame (look.draw), so nothing of it can be hit or can hit.
  const LEN = 210, FIN = 150, ROLL = 36, WIDE = 46, NEAR = 72, EDGE = 90, TEAR = 106, HOME = 114, DOWN = 124;
  const GIRD = TH.mat('metal', '#7c8496', { len: 7, amp: 0.8 }), DARK = TH.mat('stone', '#3e4554', { len: 7, amp: 0.8 }), BRICK = TH.mat('stone', '#6e5648', { len: 6, amp: 0.8 }), box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const pane = (S, x, y, w, h, lit) => { S.poly(box(x - 1, y - 1, w + 2, h + 2), '#0c0a10', { on: true }); S.poly(box(x, y, w, h), lit ? '#c8641e' : '#1c2230', { on: true }); if (lit) { S.poly(box(x, y, w, h * 0.6), '#ffb040', { on: true }); S.poly(box(x, y, w * 0.5, 1), '#ffe8b0', { on: true }); } };
  const masonry = (S, x0, y0, x1, y1, w, h, sd) => { for (let y = y0, r = 0; y < y1; y += h, r++) { S.ln([[x0, y], [x1, y]], '#1c2028', 1, { on: true }); for (let x = x0 + (r % 2 ? w / 2 : 0) + h2(r, sd) * 5; x < x1; x += w * (0.8 + h2(x, sd + r) * 0.5)) { S.ln([[x, y], [x, y + h]], '#1c2028', 1, { on: true }); S.ln([[x + 1, y + 1], [x + 5, y + 1]], '#8a94a4', 1, { on: true }); } } };
  // one piece of the belly as he sees it: the rail on top at y 0, behind it whatever hangs down in the world and stands up here
  const city = i => sc('tencity' + i, 160, 170, 80, 92, S => {
    const post = (x, h) => { S.group(GIRD, { z: 0, sm: 0 }, () => { S.slab(box(x - 1.5, -h, 3, h + 12), 1, 2); S.slab(box(x - 5, -h - 2, 10, 3), 1, 2); }); S.group(RUST, { z: 2, sm: 0 }, () => S.slab([[x - 5, -h - 14], [x + 5, -h - 14], [x + 7, -h - 2], [x - 7, -h - 2]], 2, 3)); pane(S, x - 3.5, -h - 12, 7, 8, true); };
    if (i === 0) { S.group(BRICK, { z: -2, sm: 0.4, sd: 4 }, () => { S.slab(box(-66, -44, 56, 60), 2, 5); S.slab(box(-70, -49, 64, 7), 1.5, 7); }); masonry(S, -65, -40, -11, 8, 14, 9, 3); for (const [x, y, l] of [[-58, -36, 1], [-42, -36, 1], [-24, -36, 0], [-58, -18, 0], [-42, -18, 1], [-24, -18, 1]]) pane(S, x, y, 8, 11, l); post(44, 40); S.group(RUST, { z: 1, sm: 0 }, () => S.slab(box(-40, -62, 3, 14), 1, 2)); }
    if (i === 1) { S.group(DARK, { z: -2, sm: 0.5, sd: 8 }, () => S.slab([[-22, 12], [-17, -30], [-10, -62], [-2, -84], [6, -60], [14, -26], [20, 12]], 5, 12)); S.group(PLATE, { z: 6, sm: 0.4, sd: 6 }, () => S.slab([[-20, 12], [-15, -30], [-9, -60], [-2, -82], [-3, -40], [-5, 12]], 3, 5)); S.ln([[2, 6], [4, -20], [0, -44], [1, -66]], C.cd, 4, { on: true }); S.ln([[2, 6], [4, -20], [0, -44], [1, -66]], C.c, 2, { on: true }); S.ln([[3, -8], [3, -22], [1, -38]], C.w, 1, { on: true }); post(-56, 30); post(54, 48); }
    if (i === 2) { post(-52, 34); post(28, 34); S.ln([[-52, -30], [-36, -42], [-12, -47], [10, -42], [28, -30]], '#1a1418', 2); for (let k = 0; k < 6; k++) { const x = -42 + k * 12, y = -38 - sin((k + 0.6) / 6 * PI) * 9; S.poly([[x - 4, y], [x + 4, y], [x + (h2(k, 4) - 0.5) * 6, y - 13 - h2(k, 5) * 5]], [C.o, '#f0dcb4', C.od, C.c][k % 4]); S.ln([[x - 4, y], [x + 4, y]], '#1a1418', 1); } S.group(BRICK, { z: -3, sm: 0.4, sd: 9 }, () => S.slab(box(46, -28, 40, 44), 2, 5)); masonry(S, 47, -24, 84, 10, 13, 9, 7); pane(S, 53, -20, 8, 11, true); pane(S, 68, -20, 8, 11, true); }
    S.group(PLATE, { z: 4, sm: 0.5, sd: 5 + i }, () => S.slab(box(-110, 10, 220, 90), 3, 6)); masonry(S, -84, 13, 84, 90, 27, 15, i + 2); S.group(TOPS, { z: 11, sm: 0.3, sd: 2 }, () => S.slab(box(-110, 8, 220, 5), 1.5, 3));
    for (let k = 0; k < 4; k++) { const x = -70 + k * 38 + h2(k, i) * 10, y = 26 + (k + i) % 3 * 15; pane(S, x, y, 7, 9, h2(k, i + 5) > 0.3); if (h2(k, i + 8) > 0.4) pane(S, x + 11, y, 7, 9, h2(k, i + 6) > 0.4); }
    S.group(RUST, { z: 9, sm: 0 }, () => S.slab(box(-110, 62, 220, 5), 2, 4)); S.ln([[-80 + i * 20, 24], [-60 + i * 20, 34], [-50 + i * 24, 30], [-28 + i * 24, 46], [-20 + i * 20, 42]], C.cd, 3, { on: true }); S.ln([[-80 + i * 20, 24], [-60 + i * 20, 34], [-50 + i * 24, 30], [-28 + i * 24, 46], [-20 + i * 20, 42]], C.c, 1, { on: true });
    S.group(GIRD, { z: 14, sm: 0 }, () => { for (let x = -72; x < 84; x += 32) S.slab(box(x, 2, 4, 9), 1, 2); S.slab(box(-110, -2, 220, 5), 1.5, 4); }); S.ln([[-80, -2], [80, -2]], '#e8eef8', 1, { on: true });
  }, { edge: C.ink });
  // further away: the same city as a shape, a few windows in it
  const far = i => TH.pic('tenfar' + i, 260, 150, c => {
    const b = (x, y, w, h) => { c.fillRect(x, y, w, h); }; c.fillStyle = i ? '#1c2540' : '#141b30'; b(-130, 34, 260, 60); for (let k = 0; k < 9; k++) { const x = -128 + k * 29, w = 14 + h2(k, i + 2) * 16, h = 24 + h2(k, i + 7) * 60; if (k % 4 === 3) { c.beginPath(); c.moveTo(x, 36); c.lineTo(x + w / 2, 34 - h); c.lineTo(x + w, 36); c.fill(); } else { b(x, 36 - h, w, h); b(x - 3, 36 - h, w + 6, 4); if (k % 2) b(x + w / 2, 22 - h, 2, 16); } }
    for (let k = 0; k < 9; k++) for (let j = 0; j < 5; j++) if (k % 4 !== 3 && h2(k * 7 + j, i + 3) > 0.5) { c.fillStyle = h2(k, j) > 0.5 ? '#c8701e' : '#6a4420'; b(-124 + k * 29 + (j % 2) * 7, 34 - j * 10, 3, 4); }
  });
  // the piece that comes down, the right way up: its belly below with the rail he rode and three dead pylons under it, torn rock and iron on top
  const block = lit => sc('tenblock' + (lit ? 1 : 0), 392, 248, 196, 240, S => {
    for (const [x, h, w, t] of [[-118, 52, 20, -6], [6, 60, 24, 4], [126, 46, 19, 5]]) { S.group(DARK, { z: -4, sm: 0.5, sd: x & 7 }, () => S.slab([[x - w, -52], [x + w, -52], [x + w * 0.5, -52 + h * 0.55], [x + t, -52 + h], [x - w * 0.6, -52 + h * 0.5]], 5, 11)); S.group(PLATE, { z: 6, sm: 0.4, sd: 3 }, () => S.slab([[x - w, -52], [x - w * 0.3, -52], [x + t - 2, -54 + h], [x - w * 0.6, -52 + h * 0.5]], 3, 5)); S.ln([[x + 3, -50], [x + 5, -52 + h * 0.4], [x + t, -52 + h * 0.75]], C.cd, 4, { on: true }); S.ln([[x + 3, -50], [x + 5, -52 + h * 0.4], [x + t, -52 + h * 0.75]], C.c, 2, { on: true }); }
    for (const x of [-160, -72, 62, 168]) { S.group(GIRD, { z: -2, sm: 0 }, () => S.slab(box(x - 1.5, -52, 3, 20), 1, 2)); S.group(RUST, { z: 0, sm: 0 }, () => S.slab([[x - 7, -34], [x + 7, -34], [x + 5, -20], [x - 5, -20]], 2, 3)); pane(S, x - 3.5, -32, 7, 8, lit); }
    S.group(DARK, { z: 0, sm: 0.6, sd: 12 }, () => S.slab([[-188, -60], [188, -60], [184, -120], [176, -150], [150, -168], [132, -204], [98, -196], [70, -222], [36, -206], [8, -232], [-30, -208], [-62, -224], [-92, -196], [-128, -200], [-150, -170], [-180, -152], [-190, -112]], 7, 14));
    for (const [x, y, x1, y1] of [[-104, -196, -114, -232], [-20, -206, -10, -240], [58, -212, 72, -238], [118, -198, 132, -226], [-160, -168, -178, -190]]) S.group(RUST, { z: 8, sm: 0 }, () => S.cap(x, y, 3, x1, y1, 2, { h: 3 }));
    S.group(BRICK, { z: 12, sm: 0.4, sd: 6 }, () => { S.slab(box(-170, -152, 84, 74), 2, 6); S.slab(box(-52, -178, 74, 100), 2, 7); S.slab(box(56, -160, 96, 82), 2, 6); }); S.group(TOPS, { z: 20, sm: 0.3, sd: 3 }, () => { S.slab(box(-175, -84, 94, 7), 2, 4); S.slab(box(-57, -84, 84, 7), 2, 4); S.slab(box(51, -84, 106, 7), 2, 4); });
    masonry(S, -168, -148, -88, -84, 15, 9, 3); masonry(S, -50, -174, 20, -84, 15, 9, 5); masonry(S, 58, -156, 150, -84, 15, 9, 8);
    const row = (x0, y0, nx, ny, sd) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) pane(S, x0 + i * 16, y0 + j * 20, 8, 11, lit && h2(i + j * 7, sd) > 0.28); }; row(-162, -144, 5, 3, 4); row(-44, -170, 4, 4, 9); row(66, -152, 5, 3, 13);
    S.group(PLATE, { z: 16, sm: 0.5, sd: 5 }, () => S.slab([[-192, -78], [192, -78], [189, -48], [-190, -46]], 3, 7)); masonry(S, -188, -74, 188, -48, 29, 13, 4); for (let i = 0; i < 9; i++) if (h2(i, 6) > 0.3) pane(S, -172 + i * 41, -68, 8, 10, lit);
    S.group(GIRD, { z: 24, sm: 0 }, () => { S.slab(box(-190, -48, 380, 6), 1.5, 4); for (let x = -180; x < 190; x += 36) S.slab(box(x, -56, 4, 10), 1, 2); }); S.ln([[-188, -43], [188, -43]], C.ol, 2, { on: true }); S.ln([[-188, -42], [188, -42]], C.o, 1, { on: true });   // the rail is still hot
    for (const L of [[[-180, -100], [-150, -122], [-128, -112], [-96, -160], [-70, -150]], [[30, -90], [44, -130], [36, -168], [52, -198]], [[150, -92], [166, -118], [158, -140]]]) { S.ln(L, C.cd, 4, { on: true }); S.ln(L, C.c, 2, { on: true }); S.ln(L.slice(0, 3), C.cl, 1, { on: true }); }
  }, { edge: C.ink });

  function under(p, z, foes, dmg) {
    const s = p.st; if (s >= ROLL + 4 && s < FIN) { p.thHide = 3; p.iframes = max(p.iframes, 3); }
    if (N.every(p, WIDE + 2, 71, 3)) foes.forEach(e => N.hurt(e, dmg, { ky: -0.4, stun: 30 })); void z;
  }
  const film = AP => {
    let RC = null, TX = 0, HX = 0;
    // the finished picture, turned by a (degrees) and drawn again; it covers the corners by coming closer
    const roll = (ctx, a) => {
      const cv = ctx.canvas, w = cv.width, h = cv.height; if (!RC) RC = document.createElement('canvas'); if (RC.width !== w || RC.height !== h) { RC.width = w; RC.height = h; } const c = RC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(cv, 0, 0);
      const r = a * RAD, co = abs(cos(r)), si = abs(sin(r)), k = max((w * co + h * si) / w, (w * si + h * co) / h); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, w, h); ctx.translate(w / 2, h / 2); ctx.rotate(r); ctx.scale(k, k); ctx.drawImage(RC, -w / 2, -h / 2); ctx.restore();
    };
    const him = (ctx, x, y, z, s, o) => { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(R(x), R(y)); ctx.scale(z, z); if (o.rot) ctx.rotate(o.rot); if (o.sy) ctx.scale(1, -1); brd(ctx, 0, -6, 1, o.a === undefined ? -7 : o.a, o.roll || 0, 1); art.draw(ctx, 'ten_aw', o.pose || 'tgrind', (s >> 1) % 2, 0, -9, false); ctx.restore(); };
    const sparks = (ctx, x, y, z, s, n) => { ctx.save(); ctx.translate(R(x), R(y)); ctx.scale(z, z); fan(ctx, 0, 0, 1, s, n, 54, true); fan(ctx, 0, 1, 1, s + 40, n >> 1, 30, false); TH.star(ctx, 0, 0, 5, 15 + (s % 2) * 6, 8, s, C.ol); TH.star(ctx, 0, 0, 3, 9, 8, s + 0.3, C.w); ctx.restore(); };
    // the world the other way up: the ring above, the belly of the city for a floor
    function turned(ctx, s, T) {
      roll(ctx, 180); const ex = SW.W - TX, ey = 48 + 22, sx = (s - ROLL) * 9, a0 = ctx.globalAlpha, tear = s >= TEAR ? s - TEAR : 0, up = tear * tear * 0.55, RY = 206;
      ctx.globalAlpha = 0.72; rect(ctx, '#0a1226', 0, 112, SW.W, 170); ctx.globalAlpha = 0.4; rect(ctx, '#0a1226', 0, 84, SW.W, 28); ctx.globalAlpha = 1; void T;
      const lay = (f, w, y, v, put) => { for (let i = floor(sx * v / w) - 1; i * w - sx * v < SW.W + w; i++) (put || blit)(ctx, f(i), R(i * w - sx * v + w / 2), y, 1); };
      if (s >= NEAR && s < EDGE) {   // close: the board on the rail
        const k = s - NEAR, x = 196 + k * 3, y = 238; ctx.globalAlpha = 0.6; rect(ctx, '#0a1226', 0, 0, SW.W, SW.H); ctx.globalAlpha = 1; for (let i = 0; i < 26; i++) { const Y = 8 + h2(i, 3) * 220, L = 60 + h2(i, 4) * 140, X = SW.W + 200 - ((h2(i, 5) * 900 + s * (44 + h2(i, 6) * 30)) % 900); rect(ctx, i % 4 ? '#24406a' : C.c, X, Y, L, i % 5 ? 2 : 3); }
        ctx.save(); ctx.imageSmoothingEnabled = false; ctx.scale(2, 2); for (let i = -1; i < 4; i++) blit(ctx, city((i + (s >> 2) + 90) % 3), i * 160 - (s * 31) % 160, y / 2 + 3, 1); ctx.restore();
        rect(ctx, C.od, 0, y - 1, x, 9); rect(ctx, C.o, 0, y + 1, x, 6); rect(ctx, C.ol, 40, y + 2, x - 40, 4); rect(ctx, C.w, 110, y + 3, max(0, x - 110), 2); him(ctx, x, y, 5, s, { a: -9 }); sparks(ctx, x - 44, y, 4, s, 26); return;
      }
      const cam = s < NEAR ? 0 : 1, hx = s < NEAR ? 128 + (s - WIDE) * 2.4 : 150 + (s - EDGE) * 9, end = s < EDGE ? 9999 : 640 - (s - EDGE) * 13;   // where the city stops
      lay(i => far(abs(i) % 2), 260, 176, 0.3, TH.put); lay(i => far((abs(i) + 1) % 2), 260, 206, 0.55, TH.put); ctx.save(); if (s >= EDGE) { ctx.beginPath(); ctx.rect(0, 0, end, SW.H); ctx.clip(); }
      if (tear) { ctx.translate(0, -R(up)); if (tear < 14) ctx.translate((tear % 2) * 2 - 1, 0); } lay(i => city(((i % 3) + 3) % 3), 160, RY, 1); const X1 = min(hx - 14, end); for (let c = 0; c < 4; c++) rect(ctx, [C.od, C.o, C.ol, C.w][c], c * 34 - (s < WIDE + 6 ? -128 : 0), RY - 3 + c, max(0, X1 - c * 34), [6, 4, 2, 1][c]); ctx.restore();
      if (s >= EDGE) { const e = end; for (let j = 0; j < 9; j++) { const Y = RY - up + 4 + j * 9, w = 5 + h2(j, 4) * 16; if (e < SW.W + 20) { rect(ctx, C.ink, e - 1, Y - 1, w + 2, 10); rect(ctx, j % 2 ? '#5c6474' : '#4a505c', e - 1, Y, w, 8); rect(ctx, '#9aa2ae', e - 1, Y, w, 1); } } }
      if (s >= TEAR - 10) { const k = c1((s - TEAR + 10) / 9), n = R(SW.W * k); ctx.save(); ctx.translate(0, -R(up)); for (let x = 0; x < min(n, end); x += 4) { const y = RY + 46 + sin(x * 0.09) * 7 + (h2(x, 3) - 0.5) * 9; rect(ctx, C.ink, x, y - 3, 4, 7); rect(ctx, C.c, x, y - 2, 4, 5); rect(ctx, C.w, x, y - 1, 4, 2); } ctx.restore();
        if (tear) { const y0 = RY + 50 - up; for (let x = 0; x < min(SW.W, end); x += 6) { const y = y0 + sin(x * 0.09) * 7 + (h2(x, 3) - 0.5) * 9; rect(ctx, '#0a1226', x, y, 6, SW.H); rect(ctx, C.ink, x, y, 6, 2); } for (let i = 0; i < 26; i++) { const X = h2(i, 5) * end, q = tear * (0.7 + h2(i, 6) * 0.8); blit(ctx, rock(i % 3 ? 0 : 1, (i + s) % 12, i % 3), X, RY + 58 - up * 0.6 - q * 5 + (h2(i, 8) - 0.5) * 26, 1); } } }
      for (let i = 0; i < 14; i++) {   // the loose stones: out of the belly behind him, up at the enemy
        const s0 = WIDE - 2 + i * 4 + (i % 3), k = s - s0; if (k < 0 || k > 26 || (s0 > 74 && s0 < EDGE - 8)) continue; const X0 = 90 + ((i * 71) % 190), u = k / 17, tx = ex + (h2(i, 3) - 0.5) * 34, z = i % 3 === 0 ? 2 : i % 3;
        if (u < 1) { const X = lerp(X0, tx, u), Y = lerp(RY - 8, ey, u * u * 0.6 + u * 0.4); for (let j = 0; j < 3; j++) rect(ctx, j === 1 ? C.c : '#5c6474', X - 6 + j * 6, Y + 10, 1 + (j === 1 ? 1 : 0), 14 + u * 26); blit(ctx, rock(z, (k + i) % 12, i % 3), X, Y); }
        else { const q = k - 17; if (q < 3) TH.star(ctx, tx, ey, 6, 26 - q * 4, 9, i, q ? C.c : C.w); TH.puffs(ctx, tx, ey, 18, q / 10, ['#23272f', '#5c6474', '#d8dee8'], { n: 7, rise: -8 }); for (let j = 0; j < 7; j++) { const an = h2(i, j) * PI * 2, r = 6 + q * 5; rect(ctx, j % 3 ? '#8a92a0' : C.c, tx + cos(an) * r, ey + sin(an) * r, 3, 3); } }
      }
      if (s < TEAR - 2 && hx < end + 10) { him(ctx, hx, RY - 2, 2, s, {}); sparks(ctx, hx - 22, RY - 1, 2, s, 24); }
      else { const k = s - (EDGE + (640 - 150 + 10) / 22), u = max(0, k); him(ctx, min(hx, end + 10) + u * 5, RY - 2 - u * 9 + u * u * 0.35, 2, s, { pose: 'tspin', a: 0, rot: R(u / 3) * PI / 2 }); }
      void cam; ctx.globalAlpha = a0;
    }
    const PIECES = 7, side = () => (TX > SW.W / 2 ? -1 : 1);   // he rides it down on the shoulder that is in the picture
    function falls(ctx, s, gy) {   // the right way up again
      const L = s - DOWN, D = FIN - DOWN, k = c1((L - 6) / (D - 6)), y = lerp(-26, gy, k * k * k * 0.75 + k * 0.25), x = TX; ctx.globalAlpha = 0.6 * c1(L / 14); rect(ctx, '#070b18', 0, 0, SW.W, SW.H); ctx.globalAlpha = 0.5 + 0.4 * c1(L / D); const w = 30 + 160 * c1(L / D); rect(ctx, C.ink, x - w, gy - 2, w * 2, 5); ctx.globalAlpha = 1;
      for (let i = 0; i < 22; i++) { const X = x + (h2(i, 3) - 0.5) * 330, v = 5 + h2(i, 4) * 6, Y = ((h2(i, 5) * 300 + L * v * 1.4) % 300) - 20; if (Y < gy - 4) { if (i % 4 === 0) blit(ctx, rock(0, (i + s) % 12, i % 3), X, Y); else rect(ctx, i % 3 ? '#8a92a0' : C.c, X, Y, 2, 5); } }
      if (k > 0) { for (let i = 0; i < 24; i++) rect(ctx, i % 3 ? '#38507a' : C.cl, x - 196 + i * 17, y - 236 - 60 * h2(i, 7), 1 + (i % 2), 60 + h2(i, 8) * 40); blit(ctx, block(true), x, y); him(ctx, x + side() * 164, y - 160, 1, s, { a: -4 }); }
    }
    function lands(ctx, s, gy) {
      const t = s - FIN, x = TX, hs = G.hitstop; if (t === 0 && hs > 3) {   // two printed pictures, then the thing itself
        const neg = hs > 6; rect(ctx, neg ? C.ink : C.w, 0, 0, SW.W, SW.H); for (let i = 0; i < 40; i++) { const a = -PI * (i + 0.5) / 40, r0 = 150 + h2(i, 3) * 60; TH.line(ctx, x + cos(a) * r0, gy + sin(a) * r0, x + cos(a) * 520, gy + sin(a) * 520, 2 + (i % 4) * 2, [neg ? (i % 5 ? C.w : C.o) : i % 5 ? C.ink : C.o]); }
        blit(ctx, sc('tenblock2', 392, 248, 196, 240, S => { S.group(DARK, { sm: 0 }, () => { S.slab([[-190, -46], [190, -48], [184, -120], [176, -150], [150, -168], [132, -204], [98, -196], [70, -222], [36, -206], [8, -232], [-30, -208], [-62, -224], [-92, -196], [-128, -200], [-150, -170], [-180, -152], [-190, -112]], 2, 4); for (const [X, h, w, q] of [[-118, 52, 20, -6], [6, 60, 24, 4], [126, 46, 19, 5]]) S.slab([[X - w, -52], [X + w, -52], [X + w * 0.5, -52 + h * 0.55], [X + q, -52 + h], [X - w * 0.6, -52 + h * 0.5]], 2, 4); }); }, { mono: neg ? C.w : C.ink, edge: neg ? C.ink : C.w }), x, gy); TH.cracks(ctx, x, gy, 230, 1, neg ? C.w : C.ink, neg ? C.o : C.c); for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) if (h2(i, j) > 0.4) rect(ctx, neg ? C.ink : C.o, x - 166 + i * 21, gy - 160 + j * 24, 8, 11);
        him(ctx, x + side() * 164, gy - 160, 1, s, { a: -4 }); return;
      }
      const sink = t < 12 ? 0 : t - 12, rub = c1(sink / 10), lit = t < 5 || (t < 12 && t % 4 < 2); ctx.globalAlpha = 0.5 * (1 - c1((t - 26) / 14)); rect(ctx, '#070b18', 0, 0, SW.W, SW.H); ctx.globalAlpha = 1;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SW.W, gy); ctx.clip(); for (let i = 0; i < PIECES; i++) { const w = 392 / PIECES, X = x - 196 + i * w, q = max(0, sink - abs(i - 3) * 1.4), dy = q * q * 0.8 + (t < 12 && t > 4 ? h2(i, t >> 1) * 2 : 0); if (dy > 236) continue; ctx.save(); ctx.beginPath(); ctx.rect(R(X), 0, Math.ceil(w), gy); ctx.clip(); blit(ctx, block(lit), x + (q ? (i - 3) * q * 0.5 : 0), gy + dy); ctx.restore(); } ctx.restore();
      TH.cracks(ctx, x, gy, 240, 1, C.ink, t < 30 ? C.c : C.cd); const W0 = 170 + out(t / 26) * 90;
      for (const e of [-1, 1]) for (let j = 0; j < 3; j++) TH.puffs(ctx, x + e * (W0 - j * 50), gy - 5 - j * 5, 46 - j * 5, c1(t / 34 - j * 0.06), ['#1a1d25', '#3e4554', '#6c7484'], { n: 13, rise: 18, flat: 0.5, seed: j + e + 4 });
      for (const e of [-1, 1]) for (let j = 0; j < 9; j++) { const L = (30 + h2(j, 4) * 60) * (1 - c1(t / 20)); if (L > 2) rect(ctx, j % 3 ? '#b8c0cc' : C.c, e > 0 ? x + W0 + j * 3 : x - W0 - j * 3 - L, gy - 4 - h2(j, 6) * 30, L, j % 2 ? 1 : 2); }
      if (sink) for (let j = 0; j < 5; j++) TH.puffs(ctx, x - 130 + j * 65, gy - 10 - sink * 1.4, 44, c1(sink / 26), ['#1a1d25', '#4a5160', '#7c8494'], { n: 12, rise: 14, seed: j });
      for (let i = 0; i < 30; i++) { const vx = (h2(i, 3) - 0.5) * 15, vy = -4 - h2(i, 4) * 9, X = x + (h2(i, 3) - 0.5) * 300 + vx * t, gyy = gy - 5, Y = min(gyy, gy - 40 + vy * t + t * t * 0.24), a = Y >= gyy ? 0 : t; if (t > 44 + h2(i, 6) * 12) continue; blit(ctx, rock(i % 4 === 0 ? 1 : 0, (i + a) % 12, i % 3), X, Y); }
      if (rub > 0) for (let i = 0; i < 17; i++) { const X = x + (h2(i, 13) - 0.5) * 300 * (1 - (i % 3) * 0.24), g = i % 3 * 11, d = max(0, t - 40 - h2(i, 9) * 8); blit(ctx, rock(2, (i * 5) % 12, i % 3), X, gy - 8 - g * rub + (1 - out(rub)) * 26 + d * d * 0.4); }
      const u = c1((t - 13) / 17), X = lerp(x + side() * 164, HX, u), Y = lerp(gy - 154, gy, u * u) - sin(PI * u) * 34; if (t < 30) him(ctx, X, Y - 6, 1, s, u > 0 ? { pose: 'tspin', a: 0, rot: (HX < x ? -1 : 1) * R(u * 4) * PI / 2 } : { a: -4 });
    }
    return {
      len: LEN, fin: FIN, bu: 122, own: 72, cu0: 14, cu1: 34, c: [C.ol, C.o, C.od, C.c], noDark: true,
      zoom: AP.shots([[0, 1, 0, 'hero'], [4, 2, 1, 'hero', 0, -16], [25, 1.8, 1, 'hero', 0, -14], [ROLL - 3, 1, 0, 'mid', 0, 0], [DOWN, 1, 0, 'target'], [FIN + 32, 1, 0, 'mid'], [LEN - 6, 1, 0, 'hero']]),
      card: AP.card({ from: 4, to: 34, c1: C.ol, c2: C.od, tag: 'THE THORN KING', glyph(ctx, x, y, t) { brd(ctx, x, y, 1, 0, t * 32, 1); } }),
      every(s, { p }) {
        const q = st(p), d = p.face; if (s < 22) board(q, { x: p.x - d * 14, y: p.y - 19, a: -86, roll: 4 }); else if (s < ROLL) { const k = c1((s - 22) / 5), u = c1((s - 29) / 4); board(q, { x: lerp(p.x - d * 14, p.x, k), y: lerp(p.y - 19, p.y - 9, k) - u * 14, a: s < 29 ? lerp(-86, 0, k) : lerp(16, -56, u) }); q.lift = u * 14; q.liftT = q.t; }
        if (s === 12) sfx('select'); if (s === 18) { sfx('perfect'); fx.flash(C.c, 4); } if (s === 27) sfx('land'); if (s === ROLL - 3) { sfx('heavy'); sfx('explode'); fx.shake(8, 14); } if (s === ROLL || s === HOME) { sfx('roar'); sfx('charge'); }
        if (s >= WIDE && s < TEAR && s % 5 === 0) sfx('zap'); if (s > WIDE + 14 && s < TEAR && s % 6 === 0) sfx('heavy'); if (s === TEAR - 8) sfx('shard'); if (s === TEAR) { sfx('explode'); fx.shake(10, 20); } if (s === DOWN + 8) sfx('dash'); if (s === FIN + 13) { sfx('explode'); fx.shake(9, 26); } if (s === FIN + 31) { sfx('land'); fx.ring(p.x, p.y - 6, C.c, 6, 34, 12); }
      },
      build() {}, finish() { AP.stop(10); fx.shake(16, 34); sfx('explode'); sfx('heavy'); sfx('perfect'); },
      pose(s) { return s < 12 ? ['tgog', 0] : s < 22 ? ['tgog', 1] : s < 29 ? ['tpop', 0] : s < FIN + 30 ? ['tpop', 1] : s < FIN + 36 ? ['land', 0] : ['cheer', 0]; },
      look(s, { p, T }) {
        const L = {}; p.thHide = s >= ROLL + 4 && s < FIN + 30 ? 3 : 0; st(p).gog = s >= 14 && s < FIN + 44; if (T) TX = SW.clamp(T.x - G.cam.x, 40, SW.W - 40); HX = p.x - G.cam.x; const gy = FLOOR - G.cam.y;
        if (s >= ROLL && s < FIN + 46) L.draw = ctx => {
          if (s < WIDE) { const a = ease((s - ROLL + 1) / (WIDE - ROLL)) * 180; if (a < 90) roll(ctx, a); else { turned(ctx, s, T); roll(ctx, a - 180); } }
          else if (s < HOME) turned(ctx, s, T); else if (s < DOWN) { const a = ease((s - HOME + 1) / (DOWN - HOME)) * 180; if (a < 90) { turned(ctx, s, T); roll(ctx, a); } else { rect(ctx, C.ink, 0, 0, 1, 1); roll(ctx, a - 180); } } else if (s < FIN) falls(ctx, s, gy); else lands(ctx, s, gy);
        };
        return L.draw ? L : null;
      }
    };
  };

  const em = q => TH.po(q.split(' ').map(v => { const [x, y] = v.split(',').map(Number), a = -0.5; return (x * cos(a) - y * sin(a)).toFixed(1) + ',' + (x * sin(a) + y * cos(a)).toFixed(1); }).join(' '));   // the board, its nose up
  TH.hero('ten', {
    hero: { name: 'Ten', alias: 'The Underside Rider', title: 'Best Rider of the Cloudroot', energy: 'Lift', color: '#ff8a2a', colorHi: '#ffd08a', element: 'Board', sig: 'Board Out', combo: 'swift', route: 'kael', modeKind: 'speed', pitch: 1.25, trait: 'newline', blurb: 'A dead pylon stone wakes if you ride it right.\nA new trick each time hits harder. A bail loses it.' },
    style: { name: 'underside', def: { c: ['#ff8a2a', '#2ae0e8', '#ffd08a'], shape: 'streak', g: 0.05, spd: 1.8, life: 18, drag: 0.93 } },
    moves: {
      u: { id: 'ten_kickflip', name: 'Kickflip', dmg: 8, desc: 'The board flips out from under him and hits twice.', cast: kickflip },
      su: { id: 'ten_popup', name: 'Pop Up', dmg: 15, desc: 'He stamps on the tail. The nose comes up under a chin, and he goes with it.', cast: popUp },
      i: { id: 'ten_grind', name: 'Grind', dmg: 23, desc: 'A rail of sparks, straight through whoever stands on it.', cast: grind },
      si: { id: 'ten_dropin', name: 'Drop In', dmg: 46, desc: 'Up a wall of light, over the top, and down on somebody\'s head.', cast: dropIn },
      sig: { id: 'ten_boardout', name: 'Board Out', dmg: 48, desc: 'The board flies across the ring and comes home. It hits both ways. Until then he is on foot.', cast: boardOut },
      ult: { id: 'the_underside', name: 'The Underside', dmg: 6, desc: 'The world turns over. He grinds the belly of the hanging city from end to end, and its loose stones come down.', fn: under }
    },
    mode: ['tilt_form', 'Full Tilt'], awaken: ['no_down', 'No Down', 'Awakening: +40% damage and super armour for 15 s. Jump in the air and the ceiling is his floor. S or jump drops him.'], trait, fin, draw, film,
    lines: [['Who\'s looking down now?', '見下ろされてるのは、どっち？', '¿Quién mira ahora hacia abajo?', '现在是谁在往下看？'], ['Gravity says hi.', '重力がよろしくってさ。', 'La gravedad te saluda.', '重力向你问好。'], ['Up is wherever I say.', '上は俺が決める。', 'Arriba es donde yo diga.', '哪边是上，我说了算。']],
    rig: { head: 'ten', sc: SCALE, limb: 3, bulk: 6, outline: '#140c0a', trailLen: 5, trailW: 1, c: { skin: '#f0b890', hair: '#e6d6a4', hairD: '#b8965a', top: '#f0dcb4', arm: '#ff8a2a', fore: '#ff8a2a', hand: '#f0b890', pants: '#4a3a38', boots: '#f0b890', belt: '#ff8a2a', chest: '#ff8a2a', trail: '#ff8a2a', eye: '#2a1408', acc: '#d08a40', accD: '#2c1a12', glow: '#6a4a2a' } }, borrow: 'kael',
    look: {
      words: ['NEW LINE'], kinds: '---PR', chain: 'kick spin heel stomp', matter: 'steel', form: 'twin', swing: 'arc', pose: 'crouch', weight: '01221', ultForm: 'quake', bal: [1.59, 1.32],
      motifs: { ten_kickflip: 'throw', ten_popup: 'rise', ten_grind: 'dash', ten_dropin: 'dive', ten_boardout: 'throw' },
      emblem: [[3, TH.po('-13,3 -4,2 -6,5 -15,6')], [3, TH.po('-12,8 -1,6 -3,9 -11,10')], [5, em('-10,3 9,3 7,7 -8,7')], [2, em('-13,-3 -11,2 -10,4 9,4 12,1 14,-3')], [4, em('-13,-4 -10,-3 10,-3 14,-6 12,-1 -11,-1')], [5, em('-5,0 -3,3 -2,1 1,3 0,0 3,1 5,3 5,1 2,-1')]],
      own: { 2: ['stone', '#5c6474'], 3: ['glow', '#ff8a2a'], 4: ['stone', '#b4bcc8'], 5: ['glow', '#2ae0e8'] }, debris: [['slab', 'stone', '#5c6474'], ['chunk', 'stone', '#8a92a0'], ['spike', 'glow', '#2ae0e8']],
      stage: { em: 'kite', sk: 'pylons', dr: 'dust', top: '#101a30', hor: '#d8702a', open: 'slant' }, blow: { a: 'fall', b: 'cross', z: 1 }
    },
    tr: {
      'The Underside Rider': ['El Jinete del Envés', '倒悬骑手'], 'Best Rider of the Cloudroot': ['El Mejor Jinete de la Raíz de Nubes', '云根第一骑手'], 'Lift': ['Ascenso', '升腾'], 'Board': ['Tabla', '滑板'],
      'A dead pylon stone wakes if you ride it right.': ['Una piedra de pilón muerta despierta si la montas bien.', '死去的塔柱石，骑对了就会醒来。'], 'A new trick each time hits harder. A bail loses it.': ['Cada truco nuevo pega más fuerte. Una caída lo pierde.', '每次换新招威力更强，摔倒就归零。'],
      'Kickflip': ['Kickflip', '尖翻'], 'The board flips out from under him and hits twice.': ['La tabla sale girando de debajo de él y golpea dos veces.', '滑板从脚下翻转飞出，命中两次。'],
      'Pop Up': ['Pop Up', '挑板'], 'He stamps on the tail. The nose comes up under a chin, and he goes with it.': ['Pisa la cola. La punta sube bajo una barbilla y él sube con ella.', '他一脚踩下板尾，板头挑向下巴，人也随之腾空。'],
      'Grind': ['Grind', '滑杆'], 'A rail of sparks, straight through whoever stands on it.': ['Un riel de chispas que atraviesa a quien esté encima.', '一道火花之轨，直穿挡在上面的人。'],
      'Drop In': ['Drop In', '下池'], 'Up a wall of light, over the top, and down on somebody\'s head.': ['Sube por un muro de luz, pasa por encima y cae sobre la cabeza de alguien.', '冲上光之墙，越过顶端，砸在敌人头上。'],
      'Board Out': ['Tabla Fuera', '飞板'], 'The board flies across the ring and comes home. It hits both ways. Until then he is on foot.': ['La tabla cruza el ring y vuelve a casa. Golpea a la ida y a la vuelta. Mientras tanto, él va a pie.', '滑板横飞全场再飞回来，去回都能命中。在那之前他只能步行。'],
      'The Underside': ['El Envés', '城底'], 'Full Tilt': ['A Toda Tabla', '全速倾斜'], 'No Down': ['Sin Abajo', '没有下面'], 'NEW LINE': ['LÍNEA NUEVA', '新线路'],
      'Awakening: +40% damage and super armour for 15 s. Jump in the air and the ceiling is his floor. S or jump drops him.': ['Despertar: +40% de daño y superarmadura durante 15 s. Salta en el aire y el techo es su suelo. S o salto lo deja caer.', '觉醒：15秒内伤害+40%并获得霸体。空中再跳，天花板就是他的地面。按S或跳跃落下。']
    },
    ultTr: ['El mundo se da la vuelta. Recorre de punta a punta el vientre de la ciudad colgante, y sus piedras sueltas se vienen abajo.', '世界翻转过来。他沿着悬空之城的腹部从头滑到尾，松动的石块纷纷砸落。']
  });
  art.HEADS.ten = ['.h.hh..hh..', 'hhhhhhhhhh.', '.hhhhhhhhhh', 'hhhMmmMmmM.', 'hHMMWmMWmM.', 'HhsssssesS.', '.HHssssess.', '..Sssssssss', '..Sssssss..', '...Sssss...'];
  art.HEADS.ten_aw = ['h.hh.hh.hh.', 'hh.hhhhh.hh', '.hhhhhhhhh.', 'hhhhhhhhhh.', 'Hhhhhsshss.', 'HMMMggMggM.', '.HHMgwMgwM.', '..Sssssssss', '..Sssssss..', '...Sssss...'];
  TH.sheet(() => art.bake('ten_aw', { head: 'ten_aw', sc: SCALE, limb: 3, bulk: 6, outline: '#06262e', trailLen: 7, trailW: 1, c: { skin: '#f0b890', hair: '#f4e8bc', hairD: '#c8a868', top: '#fff0cc', arm: '#ffa040', fore: '#ffb868', hand: '#f8c8a0', pants: '#3a2e34', boots: '#f8c8a0', belt: '#2ae0e8', chest: '#2ae0e8', trail: '#2ae0e8', eye: '#ffffff', acc: '#c88a44', accD: '#0a3a46', glow: '#2ae0e8' } }, 'hero'));
})();
