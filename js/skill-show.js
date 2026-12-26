'use strict';
// Shattered Worlds — every skill told from start to end, for all 64 heroes (the user, 2026-12-22: "improve" on the skills,
// after the first pass had mostly changed the first frames). Draw-only: no timing, hit box, damage, state or random
// number that a fight reads. Loaded after js/skill-plus.js, whose watch on each fighter (which skill, since when) it uses.
//   EMBLEM   each hero has one bold picture of their own, solid pixels in their two colours and a dark edge: Garo's
//            four-bladed wheel, Ryo's taiji, Oda's bell, Hart's spear ... (Itsuki has five, one for each element)
//   WIND-UP  U: it spins up in the hand. S + U: it opens in front like a gate, and stays while a guard is held.
//            I: it rises huge behind the shoulders. S + I: it climbs overhead. W + O: three of them circle the hero
//   TRAVEL   a shot drags a solid ribbon, cut differently for each of the five skills, and leaves prints of the emblem
//   STRIKE   a skill that hits with the body or a weapon gets one great stroke in the hero's matter
//   HIT      the same star burst for nearly everyone (the 'hit' strip of js/moves.js) is gone. The emblem lands on the
//            target instead, in one of ten ways picked by what the skill does (js/skillanim.js MOTIF), never the same
//            way twice for one hero
//   FADE     the emblem crumbles; pieces of it drop, lie on the floor for a moment and go out
// SW.skillShow.on = false turns it off.
(function () {
  const SW = window.SW, G = SW.game, D = SW.data, fx = SW.fx, SP = SW.strikePlus, KP = SW.skillPlus, K = SW.skillfx, P = SW.Player && SW.Player.prototype;
  if (!SP || !SP.paint || !SP.paint.SHAPE.fill || !KP || !P) return;
  const SH = SW.skillShow = { on: true, own: () => false };
  const { begin, stamp, SHAPE: S, BW, BH } = SP.paint, h2 = SP.h2, abs = Math.abs, R = Math.round, PI = Math.PI, cos = Math.cos, sin = Math.sin, RAD = PI / 180;
  const c1 = t => (t < 0 ? 0 : t > 1 ? 1 : t), out = t => { t = c1(t); return 1 - (1 - t) * (1 - t) * (1 - t); }, back = t => { t = c1(t) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; };

  // ================= matter for skills: hairlines made solid (melee keeps its own, js/strike-plus.js) =================
  const M = SP.matter;
  const M2 = {
    blade(s, d, x, y, t, sd) { if (s < t * 1.2 - 0.15 || d < -0.9) return 0; const f = s * 7 - Math.floor(s * 7), lim = 0.45 + 0.55 * f; if (d > lim) return 0; return d > lim - 0.3 ? 4 : d > 0.05 ? 3 : d > -0.5 ? 2 : 1; },   // saw teeth
    duo(s, d, x, y, t, sd) { if (s < h2(Math.floor(d * 6 + 9), sd) * 0.4 + t * 1.1 - 0.15) return 0; return d > 0.12 ? (d > 0.75 ? 2 : 4) : d > -0.06 ? 3 : d < -0.78 ? 3 : 1; },   // light and dark side by side
    plate(s, d, x, y, t, sd) { const c = Math.floor(s * 6); if (h2(c, sd) < t * 1.4 - s * 0.4 || abs(d) > 0.94) return 0; const f = s * 6 - c; if (f < 0.12) return 7; if (abs(d) > 0.4 && abs(d) < 0.62 && f > 0.42 && f < 0.66) return 4; return d > 0.55 ? 3 : d > -0.3 ? 2 : 1; },
    links(s, d, x, y, t, sd) { if (s < t * 1.2 - 0.12) return 0; const q = s * 6 - Math.floor(s * 6), a = abs(d), b = abs(q - 0.5) * 2; if (Math.floor(s * 6) & 1) return a < 0.42 ? (d > 0.1 ? 4 : d > -0.2 ? 2 : 1) : 0; return a < 0.95 && (a > 0.34 || b > 0.6) ? (d > 0.5 ? 4 : d > 0 ? 3 : d > -0.6 ? 2 : 1) : 0; }
  };
  const OWNM = { garo: M2.blade, ferra: M2.plate, tarek: M2.links, ryo: M2.duo };
  const _lk = SP.lookOf, LK = {};
  const lookOf = SH.lookOf = (id, slot) => { const n = id === 'itsuki' ? ((slot || 0) % 5 + 5) % 5 : 0, k = id + n; if (LK[k]) return LK[k]; const L = _lk(id, n); return (LK[k] = L && { m: OWNM[id] || L.m, pal: L.pal }); };

  // ================= the emblems: outlines in a circle of ten, facing right =================
  // a part: [colour, outline, outline ...] filled even-odd. Colours: 1 dark 2 main 3 light 4 white 5, 6 the style's own 7 edge
  const pol = (a, r, x, y) => [(x || 0) + cos(a * RAD) * r, (y || 0) + sin(a * RAD) * r];
  const st = (n, r0, r1, a, x, y) => { const p = []; for (let i = 0; i < n * 2; i++) p.push(pol((a || 0) + i * 180 / n, i % 2 ? r0 : r1, x, y)); return p; };
  const di = (r, x, y, ry) => { const p = []; for (let i = 0; i < 18; i++) p.push([(x || 0) + cos(i * PI / 9) * r, (y || 0) + sin(i * PI / 9) * (ry || r)]); return p; };
  const po = s => s.split(' ').map(q => q.split(',').map(Number));
  const ba = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * w / 2, ny = (x1 - x0) / l * w / 2; return [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]; };
  const tu = (o, a, x, y, k) => { const c = cos(a * RAD) * (k || 1), s = sin(a * RAD) * (k || 1); return o.map(q => [(x || 0) + q[0] * c - q[1] * s, (y || 0) + q[0] * s + q[1] * c]); };
  const mi = o => o.map(q => [-q[0], q[1]]);
  const ro = (n, o, a) => { const r = []; for (let i = 0; i < n; i++) r.push(tu(o, (a || 0) + i * 360 / n)); return r; };
  const cr = (r, a0, a1, w, x, y) => { const p = [], n = 12; for (let i = 0; i <= n; i++) p.push(pol(a0 + (a1 - a0) * i / n, r, x, y)); for (let i = n; i >= 0; i--) p.push(pol(a0 + (a1 - a0) * i / n, r - w * sin(i / n * PI), x, y)); return p; };   // a crescent, w thick in the middle
  const each = (c, l) => l.map(o => [c, o]);
  const E = SH.E = {
    kael: [[2, po('2,-10 -7,2 -1,2 -4,10 8,-3 2,-3 7,-10')], [4, po('3,-8 -3,0 2,0 0,5 5,-2 0,-2 4,-8')]],
    nyra: [...each(3, ro(6, po('-1,0 -1,-10 0,-11 1,-10 1,0'))), ...each(2, ro(6, po('0,-5 4,-9 4,-7 0,-3 -4,-7 -4,-9'))), [4, st(6, 1.6, 4, 0)]],
    fenn: [[2, po('-9,-10 -4,-6 4,-6 9,-10 9,-1 5,5 0,10 -5,5 -9,-1')], [1, po('-7,-6 -4,-4 -6,-2'), po('7,-6 4,-4 6,-2'), po('-3,5 3,5 0,8')], [4, po('-6,-1 -2,1 -5,2'), po('6,-1 2,1 5,2'), po('-3,5 -1,5 -2,8'), po('3,5 1,5 2,8')], [3, po('0,-5 1.6,1 0,4 -1.6,1')]],
    isolde: [[2, po('10,3 3,-1 -2,-10 -10,-9 -5,-3 -10,0 -5,2 -9,6 -2,5 3,10 4,5')], [3, po('6,2 2,1 -2,-7 -7,-8 -2,-1 -6,1 0,3')], [4, po('10,3 5,1 5,4')]],
    brakk: [[2, po('-10,-3 -5,-9 3,-10 9,-5 10,3 5,9 -4,10 -9,5')], [3, po('-10,-3 -5,-9 3,-10 1,-5 -5,-3')], [1, po('1,-5 3,-1 -1,2 1,5 -1,10 0,5 -3,2 1,-1'), po('3,-1 10,2 3,0')], [4, po('-5,-8 1,-9 -3,-6')]],
    pyra: [...each(2, ro(8, po('-4,-5 0,-7 3,-12 3,-5'))), [5, di(6.6)], [3, di(5)], [4, di(2.8)]],
    gale: [...each(2, ro(3, po('0,0 -4,-5 -2,-10 5,-10 9,-6 3,-6 1,-3'))), ...each(4, ro(3, po('-1,-3 -1,-8 4,-9 0,-7'))), [3, di(2.4)]],
    ashka: [[1, di(9.6)], [2, po('-9,-2 -4,-4 -2,-9 0,-4 5,-7 4,-2 9,0 4,2 5,8 0,4 -4,8 -3,3')], [3, po('-5,-1 -2,-3 0,-5 1,-2 4,-3 2,0 5,1 2,2 1,5 -1,2 -4,3')], [4, di(1.8)]],
    dyna: [...each(2, ro(10, ba(0, -4, 0, -8, 1.7))), ...each(3, ro(10, di(1.5, 0, -9.4), 18)), [6, st(5, 2.6, 5.6, -90)], [4, st(5, 1.2, 3, -90)]],
    vesper: [...[45, -45].map(a => [3, tu(po('0,-11 2,-7 1.4,3 -1.4,3 -2,-7'), a)]), ...[45, -45].map(a => [1, tu(po('-4,3 4,3 4,4.4 1,4.6 1,9 -1,9 -1,4.6 -4,4.4'), a)]), ...[45, -45].map(a => [4, tu(po('0,-10 .8,-7 0,2'), a)]), [2, st(4, 1.4, 4, 0)]],
    orin: [[2, po('-7,10 -7,-10 7,-10 7,10'), po('-4.6,10 -4.6,-7.6 4.6,-7.6 4.6,10')], [4, po('-4.6,10 -4.6,-7.6 1,-7.6 1,10')], [1, po('1,-7.6 4.6,-6 4.6,10 1,10')], [3, po('-9,10 9,10 9,8 -9,8'), di(.9, 2, 2)]],
    mira: [[3, po('0,-11 7,-3 4,8 -2,11 -8,2 -5,-6')], [4, po('0,-11 -1,0 -8,2 -5,-6')], [2, po('7,-3 -1,0 4,8')], [1, ba(0, -11, -1, 0, 1), ba(-1, 0, -2, 11, 1), ba(-1, 0, 7, -3, 1), ba(-1, 0, -8, 2, 1)]],
    noct: [[3, di(10)], [4, cr(10, 120, 240, 4)], [7, di(7.6, 1.4, 0)], [2, ba(-13, 0, -9, 0, 1.6), ba(9, 0, 13, 0, 1.6), ba(0, -13, 0, -9, 1.6), ba(0, 9, 0, 13, 1.6)]],
    bando: [[2, po('-10,-6 -3,-9 7,-9 11,-7 11,7 7,9 -3,9 -10,6')], [3, po('2,-9 7,-9 11,-7 11,-5 2,-5'), po('2,-4 11,-4 11,-.4 2,-.4'), po('2,.8 11,.8 11,4 2,4'), po('2,5 11,5 11,7 7,9 2,9')], [1, ba(2, -4.5, 11, -4.5, 1), ba(2, .2, 11, .2, 1), ba(2, 4.5, 11, 4.5, 1), ba(1.6, -9, 1.6, 9, 1)], [2, po('-6,2 0,-3 7,-3 8,0 2,1.6 -3,6')], [4, po('0,-2.4 6,-2.4 6.6,-1 0,-.8'), po('8,-8 10.6,-7 10.6,-5.4 8,-5.4')], [1, po('-10,-6 -7,-7.4 -7,7.4 -10,6')]],
    aldric: [[2, di(9), di(6.6)], [3, po('-1.8,-12 0,-14 1.8,-12 1.8,6 -1.8,6')], [4, po('-1.8,-12 0,-14 0,6 -1.8,6')], [1, ba(-6, 6.6, 6, 6.6, 2.2), ba(0, 7, 0, 12, 2)], [2, di(1.8, 0, 12.4)]],
    sen: [...each(2, ro(5, po('0,0 -4,-4 -4,-8 -1.6,-10.6 0,-8.4 1.6,-10.6 4,-8 4,-4'))), ...each(3, ro(5, po('0,-2 -2,-5 -1,-8 0,-7 1,-8 2,-5'))), [5, st(5, 1.4, 3.4, -90)], [4, di(1.2)]],
    vega: [[2, tu(di(12, 0, 0, 3.6), -20), tu(di(9, 0, 0, 1.9), -20)], [2, di(6.8)], [1, di(5.4, .8, .4)], [4, cr(6.8, 100, 260, 2.6)], [4, tu([...di(12, 0, 0, 3.6).slice(1, 9), ...di(10, 0, 0, 2).slice(1, 9).reverse()], -20)]],
    tessa: [[2, di(10)], [4, di(8)], ...each(1, ro(12, ba(0, -7.6, 0, -6, 1.1))), [1, ba(0, 0, 0, -6, 1.5), ba(0, 0, 4, 2.4, 1.7)], [2, di(1.3)], [3, ba(-2, -11.4, 2, -11.4, 2.2)]],
    jax: [[2, di(10), di(7.8)], [3, st(5, 3.4, 8, -90)], [4, st(5, 2, 4.6, -90)], [1, di(1.4)], [2, ba(-13, 0, -9, 0, 1.8), ba(9, 0, 13, 0, 1.8), ba(0, 9, 0, 13, 1.8), ba(0, -13, 0, -9, 1.8)]],
    ferra: [...each(2, ro(8, po('-2.2,-6 -1.7,-11 1.7,-11 2.2,-6'))), [2, di(7.8)], [3, di(6), di(3.6)], [1, di(3.6), di(1.6)], [4, cr(7.6, 190, 280, 2)]],
    kiri: [[2, po('11,-4 6,-6 2,1 -3,-10 -2,2 -11,-2 -4,6 1,8 5,4')], [4, po('-3,-10 2,1 -2,2'), po('11,-4 6,-6 3,1 5,4 7,-3')], [3, po('-11,-2 -2,2 -4,6')], [1, po('-2,2 2,1 1,8')]],
    tarn: [...[-7, 0, 7].map((x, i) => [i === 2 ? 4 : i ? 3 : 2, po('-3,-9 1,-9 6,0 1,9 -3,9 2,0').map(q => [q[0] + x - 1, q[1]])])],
    maren: [[2, ba(-12, 0, 5, 0, 2)], [3, po('4,-1.4 7,-1.4 12,0 7,1.4 4,1.4'), po('0,-7 9,-7 12,-5.4 5,-4.6 2,-4 2,4 5,4.6 12,5.4 9,7 0,7')], [4, po('7,-1 12,0 7,0'), po('8,-7 12,-5.4 7,-5.6'), po('8,7 12,5.4 7,5.6')]],
    yara: [[2, ba(-11, 0, 6, 0, 1.8)], [3, po('4,-5 13,0 4,5 6,0')], [4, po('6,0 4,-5 13,0')], [5, po('-13,-4 -8,-4 -5,0 -8,4 -13,4 -10,0')], [2, cr(9, -70, 70, 1.8, -3, 0)]],
    brann: [...[-7.5, -2.5, 2.5, 7.5].map((x, i) => [2, po('4,-11 1.6,-3 -2,6 -5,11 -3.4,2 0,-6').map(q => [q[0] + x, q[1] * (i === 0 || i === 3 ? .8 : 1)])]), ...[-7.5, -2.5, 2.5, 7.5].map((x, i) => [4, po('3.4,-9 .4,-2 -3,6 -1,-2').map(q => [q[0] + x, q[1] * (i === 0 || i === 3 ? .8 : 1)])])],
    rook: [[2, po('-8,-10 -5,-10 -5,-7 -2,-7 -2,-10 2,-10 2,-7 5,-7 5,-10 8,-10 8,-4 5,-2 6,6 9,8 9,11 -9,11 -9,8 -6,6 -5,-2 -8,-4')], [3, po('-7,-9 -6,-9 -6,-5 6,-5 5,-3 -4,-3 -7,-5'), po('-4,-1 -1,-1 -1,6 -5,6')], [4, po('-8,8 8,8 8,9.4 -8,9.4')], [1, po('1,1 3,1 3,6 1,6')]],
    sable: [[3, po('-3,0 2,-5 13,0 2,5')], [4, po('-3,0 2,-5 13,0')], [1, ba(-9, 0, -3, 0, 2.2)], [2, di(3, -11, 0), di(1.5, -11, 0)], [5, po('-1,-9 -4,-4 -2,-4 -5,1 2,-5 0,-5 3,-9')]],
    dune: [[2, di(10.4), di(7.6)], ...each(4, ro(9, po('-2.4,-8 2.4,-8 0,-2'))), ...each(3, ro(9, po('0,-8 2.4,-8 0,-2')))],
    moro: [...[-1, 0, 1].map(i => [i ? 2 : 3, po('-3,11 -4,2 -1,-7 6,-12 3,-4 4,3 3,11').map(q => [q[0] + i * 7, q[1] * (i ? .8 : 1) + (i ? 2 : 0)])]), ...[-1, 0, 1].map(i => [1, po('-1,11 -2,2 0,-5 3,-8 1,-2 1,11').map(q => [q[0] + i * 7, q[1] * (i ? .8 : 1) + (i ? 2 : 0)])])],
    pell: [[2, ba(-10, -8, 10, -8, 2.6), ba(0, -12, 0, -4, 2.6)], [3, ba(-9, -7, -9, 6, 1), ba(9, -7, 9, 6, 1), ba(0, -4, 0, 4, 1)], [4, di(2.2, -9, 8), di(2.2, 9, 8)], [2, po('-3,4 3,4 4,8 0,12 -4,8')], [4, po('-2,7 -.6,7 -1.2,9'), po('2,7 .6,7 1.2,9')]],
    hollis: [[2, st(6, 9.4, 10.6, 0)], [1, st(6, 7.8, 8.8, 0)], [3, st(6, 3.6, 4.2, 0)], ...each(2, ro(6, po('-2.2,-4.6 2.2,-4.6 3.6,-7.4 -3.6,-7.4'))), [4, po('-3,-2 0,-3.4 2,-2 -1,-1')]],
    kestra: [[2, [[0, 9], ...Array.from({ length: 11 }, (_, i) => pol(-165 + i * 15, i % 2 ? 17 : 15.6, 0, 9))]], [3, [...Array.from({ length: 11 }, (_, i) => pol(-165 + i * 15, 12, 0, 9)), ...Array.from({ length: 11 }, (_, i) => pol(-15 - i * 15, 8.6, 0, 9))]], ...[-160, -130, -100, -70, -40, -20].map(a => [1, ba(0, 9, ...pol(a, 15, 0, 9), .9)]), [4, di(1.8, 0, 9)]],
    ivo: [[2, st(7, 6, 11, -90)], [5, st(7, 4.4, 8, -90)], [3, st(7, 3, 5.6, -90)], [4, di(2)]],
    nami: [[2, po('12,-1 7,-6 0,-7 -3,-12 -6,-5 -11,-2 -13,-6 -12,1 -13,7 -9,3 0,6 4,4 7,6 8,3')], [3, po('-8,2 2,2 6,3 0,5')], [4, po('5,2 6.4,5 7.4,2 9,3.6 9.4,1'), di(1, 6, -2.6)], [1, ba(1, -3, 0, 1, .9), ba(-1.4, -3, -2.4, 1, .9)]],
    lin: [...[-64, 64].map(a => [2, tu(po('0,6 -4,-2 0,-12 4,-2'), a, 0, 3)]), ...[-34, 34].map(a => [3, tu(po('0,6 -4,-2 0,-12 4,-2'), a, 0, 3)]), [4, po('0,9 -4,1 0,-11 4,1')], [2, po('0,8 -1.4,1 0,-6 1.4,1')], [2, cr(10, 20, 160, 2, 0, 1)]],
    corvin: [[1, po('0,-7 3,-4 13,-10 11,-2 8,2 5,3 3,8 0,12 -3,8 -5,3 -8,2 -11,-2 -13,-10 -3,-4')], [2, po('3,-3 12,-8 9,-2 4,1'), po('-3,-3 -12,-8 -9,-2 -4,1')], [3, po('0,-7 2,-4 0,1 -2,-4'), po('4,-2 10,-5 7,-1'), po('-4,-2 -10,-5 -7,-1')], [4, di(.8, -1, -4), di(.8, 1, -4)]],
    thorne: [[3, po('-8,-6 -4,-10 4,-10 8,-6 8,1 5,4 5,9 -5,9 -5,4 -8,1')], [4, po('-7,-6 -3,-9 1,-9 -5,-4')], [7, di(2.6, -3.6, -1), di(2.6, 3.6, -1), po('0,2 1.4,5 -1.4,5')], [1, ba(-2.4, 6, -2.4, 9, .9), ba(0, 6, 0, 9, .9), ba(2.4, 6, 2.4, 9, .9)]],
    ume: [...each(2, ro(6, di(4.4, 0, -7, 5))), ...each(6, ro(6, di(1.1, 0, -8))), [1, di(5.4)], ...each(4, ro(8, po('-1.6,-5 1.6,-5 0,-1.6'))), [5, di(1.4)]],
    tarek: [[2, po('-12,-4 -2,-4 -2,4 -12,4'), po('-9,-1.4 -5,-1.4 -5,1.4 -9,1.4')], [3, ba(-4, 0, 3, 0, 2.6)], [2, po('2,-3 6,-9 12,-6 13,1 9,8 2,8 5,5 8,4 9,0 8,-4 6,-4 5,-1')], [4, po('6,-9 12,-6 13,1 11,0 10,-5')]],
    isa: [[2, po('-10,-10 10,-10 10,10 -10,10')], [4, ba(-6.6, -5.6, 6.6, -5.6, 2.2), ba(0, -8, 0, 8, 2.4), po('-1,-1 -7,6 -5,7.4 0,2'), po('1,-1 7,6 5,7.4 0,2')], [1, po('10,-10 10,-6 7,-10'), po('-10,10 -10,7 -6,10')]],
    garo: [...each(3, ro(4, po('-3,-3 -4,-8 0,-14 3.4,-6 3,-3'))), ...each(4, ro(4, po('-3,-3 -4,-8 0,-14 -1,-6'))), ...each(1, ro(4, po('1,-4 2,-6 .6,-10'))), [2, di(4.2)], [1, di(2.2)], [4, di(.9)]],
    mika: [[3, cr(11, 50, 310, 7.4)], [4, cr(11, 90, 270, 3)], [2, cr(6.4, 80, 280, 1.6, 2, 0)], [4, st(4, .9, 3, 0, 6, -4)]],
    oda: [[2, po('-2,-11 2,-11 3,-9 6,-6 7,4 10,8 -10,8 -7,4 -6,-6 -3,-9')], [3, po('-3,-8 0,-8 -2,4 -6,4 -5,-5')], [1, ba(-8, 4.6, 8, 4.6, 1.4), ba(-6.4, -2.6, 6.4, -2.6, 1.2)], [4, di(2, 0, 10)], [3, ba(-10, 8, 10, 8, 1.6)]],
    convergence: [[2, po('-2,-11 -9,-5 -9,5 -2,11 -4,3 -1,0 -4,-4')], [3, po('3,-11 10,-5 10,5 3,11 1,4 4,0 0,-4')], [4, po('0,-6 3,0 0,6 -2,0')], [1, po('-8,-4 -5,-3 -5,3 -8,4'), po('9,-4 6,-3 6,3 9,4')]],
    vex: [[2, po('-10,-10 4,-10 9,-6 11,0 9,6 4,10 -10,10 -10,4 2,4 5,0 2,-4 -10,-4')], [4, po('-10,-10 -5,-10 -5,-4 -10,-4'), po('-10,10 -5,10 -5,4 -10,4')], [3, ba(-13, -9, -11.4, -5, 1), ba(-13, 9, -11.4, 5, 1), po('4,-9 8,-6 10,-1 8,-1 5,-7')]],
    zara: [[4, po('-7,-11 7,-11 7,11 -7,11')], [2, po('-7,-11 7,-11 7,11 -7,11'), po('-6,-10 6,-10 6,10 -6,10')], [7, po('0,-7 5,0 4,3 1,2 2.4,6 -2.4,6 -1,2 -4,3 -5,0')], [2, po('-5,-9 -3,-9 -4,-6.6'), po('5,9 3,9 4,6.6')]],
    coda: [[2, cr(10, -160, 70, 4.6)], [3, cr(7, 20, 250, 4)], [4, cr(4, 190, 420, 2.4)], [2, po('4,8 12,12 7,3')], [3, po('-9,-3 -13,-9 -6,-8')]],
    vesna: [[1, ba(-8, 12, 2, -10, 1.8)], [2, po('1,-11 10,-9 14,-1 13,8 9,1 3,-5 0,-7')], [4, po('6,-9 11,-6 14,-1 13,8 11,0')], [5, po('-5,-3 -3,1 -5,4 -7,1')]],
    apis: [...[[0, -6.4], [-5.6, 3.2], [5.6, 3.2]].map(q => [2, st(6, 5, 5.8, 30, q[0], q[1])]), ...[[0, -6.4], [-5.6, 3.2], [5.6, 3.2]].map(q => [1, st(6, 3, 3.5, 30, q[0], q[1])]), [3, st(6, 2.4, 2.8, 30, 0, -6.4)], [4, po('-1.6,3 1.6,3 0,14')]],
    hex: [[2, po('-12,0 -6,-6 0,-8 6,-6 12,0 6,6 0,8 -6,6')], [7, po('-9,0 -4,-4.6 0,-6 4,-4.6 9,0 4,4.6 0,6 -4,4.6')], [3, di(4.6)], [7, po('0,-4.6 1.6,0 0,4.6 -1.6,0')], [2, ba(-7, -8, -9, -11, 1.4), ba(0, -9, 0, -13, 1.4), ba(7, -8, 9, -11, 1.4)]],
    lux: [[4, po('0,-11 10,7 -10,7'), po('0,-6.6 6,4.8 -6,4.8')], ...[8, 9, 10, 11, 12].map((c, i) => [c, po('2,-1 13,' + (-5 + i * 2.6) + ' 13,' + (-2.4 + i * 2.6) + ' 2,0')]), [3, ba(-13, 2, -3, -1, 1.4)]],
    fumi: [[2, di(10)], [4, di(8)], [1, ...[-210, -170, -130, -90, -50, -10].map(a => ba(...pol(a, 5.6), ...pol(a, 7.4), 1.2))], [8, ba(0, 0, 5, -4.4, 1.8)], [1, di(1.6)], [3, ba(-3, 11, 3, 11, 3)]],
    slick: [[2, po('-3,-10 2,-7 5,-10 7,-5 11,-5 8,0 11,5 6,5 5,10 1,7 -4,11 -5,6 -11,7 -8,1 -12,-3 -7,-4 -8,-9 -4,-7')], [3, di(3.4, -2.6, -2.4), di(1.6, 4, 2)], [4, di(1.4, -3.6, -3.4)], [1, po('-5,4 0,6 5,4 2,7.4 -3,7')]],
    kova: [[2, po('-11,-11 -6,-7 0,-9 6,-7 11,-11 10,-2 7,2 4,9 0,11 -4,9 -7,2 -10,-2')], [1, po('-10,-9 -7,-4 -8,-2'), po('10,-9 7,-4 8,-2'), po('-1.4,-8 1.4,-8 0,-3'), po('-8,1 -4,2 -7,3'), po('8,1 4,2 7,3')], [4, po('-7,-3 -2,-.6 -5.4,.4'), po('7,-3 2,-.6 5.4,.4')], [3, po('-3,3 3,3 0,6')], [4, po('-3,6 -1.6,6 -2.2,10'), po('3,6 1.6,6 2.2,10')]],
    hart: [[1, ba(-13, 0, 0, 0, 1.8)], [3, po('-1,0 3,-4.6 14,0 3,4.6')], [4, po('-1,0 3,-4.6 14,0')], [2, po('-1,-2 -4,-7 1,-5 2,-2'), po('-1,2 -4,7 1,5 2,2'), po('-3,1 -8,8 -6,1')]],
    elixa: [[4, po('-2.4,-11 2.4,-11 2.4,-4 9,7 7,10 -7,10 -9,7 -2.4,-4')], [2, po('-5.4,2 5.4,2 7.6,7 6,8.8 -6,8.8 -7.6,7')], [3, di(1.4, -2, 5), di(1, 2.4, 4), di(.9, 1, 7)], [1, ba(-3.6, -11, 3.6, -11, 2)]],
    tor: [[2, po('-9,-10 0,-12 9,-10 9,1 6,7 0,12 -6,7 -9,1')], [3, po('-7,-8 0,-10 0,9 -5,5 -7,0')], [1, po('1.4,-9 7,-8 7,0 5,5 1.4,8.4')], [4, st(4, 1.6, 5, 0, 0, -1)]],
    opal: [[2, po('-6,-8 6,-8 11,-2 0,11 -11,-2')], [3, po('-6,-8 0,-8 -4,-2 -11,-2'), po('4,-2 11,-2 0,11')], [4, po('0,-8 4,-2 -4,-2'), po('-6,-8 -3,-8 -7,-3')], [6, po('6,-8 11,-2 4,-2')]],
    taro: [[2, di(10, 0, -3, 6), di(7, 0, -4, 3.4)], ...each(3, [-7, -2.4, 2.4, 7].map(x => ba(x - 1, 0, x + 1.4, 4, 1.4))), ...[-6, 0, 6].map(x => [4, po('-1.6,3 1.6,3 0,6 2.4,6 -1,13 -.6,8 -2.6,8').map(q => [q[0] + x, q[1] - (x ? 1 : 0)])])],
    rue: [[4, po('-9,-9 0,-7 0,11 -5,7 -9,0')], [2, po('0,-7 9,-9 9,0 5,7 0,11')], [7, po('-7,-3 -2,-2 -3,0 -6,-.6'), po('-6,4 -1,5 -1,7')], [4, po('2,-2 7,-4 6,-1 3,0'), po('1,6 6,2 4,7 1,8')]],
    mako: [[2, po('-9,-5 3,-5 9,-3 13,0 9,3 3,5 -9,5')], [3, po('-9,-5 3,-5 9,-3 11,-1.6 -9,-1.6')], [8, po('-4,-5 -1,-5 -1,5 -4,5')], [1, po('-12,-8 -7,-5 -7,5 -12,8 -10,0')], [4, po('5,-4 10,-2 5,-2')], [5, po('-11,-3 -16,0 -11,3')]],
    sora: [[2, po('0,-12 8,-3 0,9 -8,-3')], [4, po('0,-12 8,-3 0,-3'), po('0,-3 -8,-3 0,9')], [1, ba(0, -12, 0, 9, .9), ba(-8, -3, 8, -3, .9)], [3, po('0,9 -3,12 0,13 -4,17 -1,17 2,13 0,12')]],
    ryo: [[4, di(10.4)], [7, [...Array.from({ length: 13 }, (_, i) => pol(-90 + i * 15, 9.4)), ...Array.from({ length: 9 }, (_, i) => pol(90 + i * 22.5, 4.7, 0, 4.7)), ...Array.from({ length: 9 }, (_, i) => pol(90 - i * 22.5, 4.7, 0, -4.7))]], [7, di(1.6, 0, 4.7)], [4, di(1.6, 0, -4.7)]],
    itsuki2: [[2, cr(11, 200, 400, 3.4)], [3, cr(11, 20, 190, 2.6)], [5, cr(7.6, 100, 330, 2.6)], [7, di(4.6)], [4, st(4, .9, 5.6, 0)]]
  };
  const FIVE = [   // Itsuki: fire, wind, thunder, earth, water (the order of js/strike-plus.js WHEEL)
    [[2, po('0,-13 3,-7 7,-9 7,-3 10,1 6,9 0,11 -6,9 -10,1 -6,-3 -5,-8 -2,-6')], [3, po('0,-6 3,-1 5,0 4,7 0,9 -4,7 -5,1 -2,-1')], [4, po('0,0 2,4 0,8 -2,4')]],
    [...each(2, ro(4, po('0,0 -5,-4 -4,-9 3,-11 -1,-7 1,-3'))), ...each(4, ro(4, po('-1,-3 -3,-7 1,-10 -1,-6')))],
    [[2, po('4,-13 -8,2 -1,1 -6,13 9,-4 2,-3 9,-13')], [4, po('4,-10 -4,0 2,-1 -1,7 6,-3 0,-2 6,-10')]],
    [[2, po('-11,9 -7,-3 -4,-1 0,-12 4,-4 7,-6 11,9')], [3, po('-8,8 -6,0 -3,1 0,-9 0,8')], [1, po('2,8 4,-1 7,-2 9,8')], [4, po('-1,-7 0,-11 2,-6 0,-4')]],
    [[2, po('-12,9 -10,0 -5,-7 2,-10 9,-7 11,-1 8,2 8,-2 4,-4 0,-1 1,4 6,6 12,5 12,9')], [4, po('-10,0 -5,-7 2,-10 9,-7 11,-1 8,-4 3,-7 -3,-4 -7,2')], [3, po('-9,7 -5,2 -2,3 0,7')]]
  ];
  const emOf = (id, slot) => { const L = id === 'itsuki' ? FIVE[((slot || 0) % 5 + 5) % 5] : E[id] || E.kael; if (!L.M && SW.emblems && SW.emblems.on) try { SW.emblems.of(id, L, lookOf(id, slot).pal, slot); } catch (e) { SW.emblems.on = false; console.error('emblems', e); } return L; };
  // an emblem in the buffer: o { r size, sx squeeze, a turn, g crumbled 0-1, sd, one a single colour, cut }
  function em(L, x, y, o) {
    if (L.M && SW.emblems.on) return S.pic(L.M, x, y, (o.r || 12) / 10, o.sx === undefined ? 1 : o.sx, (o.a || 0) * RAD, o.g || 0, o.sd || 1, o.cut, o.one || 0);   // carved (js/emblems.js)
    const k = (o.r || 12) / 10, sx = (o.sx === undefined ? 1 : o.sx) * k, a = (o.a || 0) * RAD, c = cos(a), s = sin(a);
    for (const p of L) { const cs = []; for (let i = 1; i < p.length; i++) { const q = p[i], n = new Array(q.length); for (let j = 0; j < q.length; j++) { const u = q[j][0], v = q[j][1]; n[j] = [x + (u * c - v * s) * sx, y + (u * s + v * c) * k]; } cs.push(n); } S.fill(cs, o.one || p[0], o.g || 0, o.sd || 1, o.cut); }
  }
  SH.em = em; SH.emOf = emOf;

  // ================= ten ways for it to land; q: { m, t, sd }, (100, 88) the middle of the target, g the floor =================
  const X0 = 100, Y0 = 88;
  const pop = t => (t < 0.1 ? 1.28 - t * 2.8 : 1), crumble = t => c1((t - 0.5) * 2.2);
  let white = false; const flash = t => (white && t < 0.12 ? 4 : 0);   // white for two real frames only (a hit-stop holds everything else still)
  // splinters of the matter driven out of the blow, uneven, longest along the way it went
  const spikes = (q, x, y, r, t, n) => { const e = out(t * 1.7), k = 1 - c1(t * 1.1 - 0.1); for (let i = 0; i < n; i++) { const a = (i + h2(i, q.sd) * 0.7) * 360 / n, c = cos(a * RAD), s = sin(a * RAD), d = r * (0.75 + 1.15 * e), l = (12 + 20 * h2(i, q.sd + 5) + (c > 0 ? 8 * c : 0)) * k; if (l > 3) S.lance(q, x + c * d, y + s * d * 0.85, a, l, (2.4 + 2.2 * h2(i, q.sd + 6)) * (0.4 + 0.6 * k), 1); } };
  const HIT = SH.HIT = {
    throw(q, L, r, t, g) {   // driven straight through: it splits front from back
      const u = out((t - 0.25) * 1.5); S.lance(q, X0 - 20 - r, Y0, 0, (58 + r * 2.4) * out(t * 3 + 0.2), r * 0.5 * (1 - t) + 1, 1);
      if (u <= 0) em(L, X0, Y0, { r: r * pop(t), a: t * 60, one: flash(t) }); else for (const e of [-1, 1]) em(L, X0 + e * u * r * 0.7, Y0 + u * u * 8, { r, a: 15 + e * u * 24, g: crumble(t), sd: q.sd, cut: [1, 0.25, X0 + e * u * r * 0.7 + Y0 * 0.25, e] });
    },
    slash(q, L, r, t) {   // cut in two on the slant
      const u = out((t - 0.12) * 1.5), nx = 0.5, ny = 0.866; for (const e of [-1, 1]) { const x = X0 + e * u * 7, y = Y0 + e * u * r * 0.42; em(L, x, y, { r: r * pop(t), g: crumble(t), sd: q.sd, one: flash(t), cut: [nx, ny, x * nx + y * ny, e] }); }
      if (t < 0.6) S.lance(q, X0 - r * 2.1, Y0 + r * 1.2, -30, r * 4.9 * out(t * 4 + 0.2), 3.4 * (1 - t) + 1, 1);
    },
    burst(q, L, r, t) {   // it bursts: hollow from the middle, five small ones thrown out
      const e = out(t * 1.5); em(L, X0, Y0, { r: r * (0.9 + 0.35 * e) * pop(t), a: t * 40, g: crumble(t + 0.12), sd: q.sd, one: flash(t) }); spikes(q, X0, Y0, r, t, 9);
      for (let i = 0; i < 6; i++) { const a = i * 60 + (q.sd % 60), d = r * (0.6 + 1.7 * e); em(L, X0 + cos(a * RAD) * d, Y0 + sin(a * RAD) * d * 0.85, { r: r * 0.34 * (1.2 - t * 0.6), a: a + 90 + t * 200, g: crumble(t), sd: i }); }
    },
    ground(q, L, r, t, g) {   // out of the floor, among torn-up ground
      const e = back(t * 3.2), rr = r * 1.18; S.ground(q, X0 - 40, g, 84, 24 * (1 - t * 0.5), out(t * 3 + 0.3)); em(L, X0, g - rr * 1.05 * e + rr * 0.25, { r: rr, g: crumble(t), sd: q.sd, one: flash(t), cut: [0, 1, g, -1] });
      for (const i of [-1, 1]) S.lance(q, X0 + i * (12 + r * 0.8), g, -90 + i * 22, (20 + r) * out(t * 3) * (1 - t * 0.6), 5, 1);
    },
    rise(q, L, r, t, g) {   // thrown up on a column
      const e = out(t * 1.7); S.lance(q, X0, g, -90, (30 + 62 * e), r * 0.62 * (1 - t * 0.7), 1); em(L, X0, Y0 + 8 - 36 * e, { r: r * pop(t), a: e * 20, sx: cos(e * PI * 2), g: crumble(t), sd: q.sd, one: flash(t) }); S.hoop(q, X0, g - 2, 8 + 26 * e, 4 * (1 - t) + 1, 0.26);
    },
    dive(q, L, r, t, g) {   // down on the head: it lands and squashes
      const u = c1(t / 0.16), y = Y0 - 60 * (1 - u * u) + (u >= 1 ? 4 : 0); if (t < 0.4) S.lance(q, X0, y - 62, 90, 62, r * 0.5 * (1 - t * 2), 1); em(L, X0, y, { r: r * (u < 1 ? 1 : pop(t - 0.16)), g: crumble(t), sd: q.sd, one: u >= 1 && u < 1.0001 && t < 0.2 && white ? 4 : 0 });
      if (u >= 1) { const e = out((t - 0.16) * 1.8); S.hoop(q, X0, g - 2, 12 + 42 * e, 5.5 * (1 - t) + 1, 0.24); for (let i = -2; i <= 2; i++) if (i) S.lance(q, X0 + i * 13, g, -90 + i * 20, 24 * Math.sin(Math.min(1, e + 0.2) * PI), 4, 1); }
    },
    dash(q, L, r, t) {   // three in a row, through and out the far side
      const e = out(t * 1.8); for (let i = 2; i >= 0; i--) { const x = X0 - r * 0.9 + e * (r * 2.3 - i * r * 0.95); em(L, x, Y0, { r: r * (1 - i * 0.2) * (i ? 1 : pop(t)), g: crumble(t + i * 0.16), sd: q.sd + i, one: i === 2 ? 1 : i === 1 ? 2 : flash(t) }); }
      for (const i of [-1, 1]) S.lance(q, X0 - 46, Y0 + i * r * 0.8, 0, 92 * e, 3.6 * (1 - t) + 0.8, 1);
    },
    blink(q, L, r, t) {   // a slit that opens, shows it, and shuts
      const w = Math.sin(Math.min(1, t * 1.05 + 0.08) * PI), H = r * 1.9; S.lance(q, X0, Y0, -90, H, 3 + r * 0.42 * w, 1); S.lance(q, X0, Y0, 90, H * 0.8, 3 + r * 0.42 * w, 1); em(L, X0, Y0, { r: r * 1.05, sx: Math.max(0.08, w), g: crumble(t), sd: q.sd, one: flash(t) });
      for (let i = 0; i < 5; i++) { const y = Y0 - 34 + i * 16; S.lance(q, X0 + (i % 2 ? 6 : -6), y, i % 2 ? 0 : 180, (14 + 14 * h2(i, q.sd)) * w, 2.2, 1); }
    },
    summon(q, L, r, t) {   // five close in and become one
      const u = c1(t / 0.3); if (u < 1) for (let i = 0; i < 5; i++) { const a = (i * 72 + u * 130) * RAD, d = r * 2 * (1 - u * u); em(L, X0 + cos(a) * d, Y0 + sin(a) * d * 0.85, { r: r * 0.46, a: i * 72 + u * 130 }); }
      else { const v = t - 0.3; em(L, X0, Y0, { r: r * 1.12 * pop(v), g: crumble(t), sd: q.sd, one: 0 }); spikes(q, X0, Y0, r, v * 1.4, 8); }
    },
    vortex(q, L, r, t) {   // round and round, wound in by two arms
      const a = t * 420; for (const e of [0, 180]) S.arc(q, X0, Y0, r * 1.5 * (1.1 - t * 0.5), a + e, a + e + 130, r * 0.3 * (1 - t * 0.4), 0.85, 1, 2.6); em(L, X0, Y0, { r: r * pop(t) * (1 - t * 0.25), a: a * 1.4, g: crumble(t), sd: q.sd, one: flash(t) });
    }
  };
  const KINDS = Object.keys(HIT), WANT = {};
  function hitsOf(id) {   // five skills, five different landings: first what the skill does, then the nearest one still free
    if (WANT[id]) return WANT[id];
    const h = D.heroes[id] || {}, kit = h.kit || [], MO = (SW.skillanim && SW.skillanim.MOTIF) || {}, ids = [kit[0], kit[1], kit[2], ((SW.moves && SW.moves.BURST[id]) || {}).id, ((SW.signature && SW.signature.SIG[id]) || {}).id];
    const def = ['throw', 'burst', 'slash', 'burst', 'summon'], r = ids.map((s, i) => MO[s] || def[i]), used = {}; let n = id.length + id.charCodeAt(0) + id.charCodeAt(id.length - 1);
    for (let i = 0; i < 5; i++) { while (used[r[i]]) r[i] = KINDS[n++ % KINDS.length]; used[r[i]] = 1; }
    return (WANT[id] = r);
  }
  SH.hitsOf = hitsOf;
  const SIZE = [15, 16, 21, 24, 18], LIFE = [22, 24, 28, 32, 28];

  // ================= start and follow =================
  const push = o => { fx.list.push(Object.assign({ vx: 0, vy: 0, g: 0 }, o)); };
  const count = k => { let n = 0; for (const q of fx.list) if (q.k === k) n++; return n; };
  const inSkill = p => p.state === 'cast' || p.state === 'rush' || p.state === 'wave';
  const _pu = P.update;
  P.update = function (g, z) {
    const at = this._kpAt, shots = z && z.shots, n0 = shots ? shots.length : 0, r = _pu.apply(this, arguments);
    if (!SH.on || !KP.on || !g || !g.state || this.dead) return r;
    try {
      const id = g.state.hero, n = this._kpSlot || 0;
      if (this._kpAt !== at && this.state !== 'ult') { this._shW = { id, n, t: 0, max: [16, 24, 24, 28, 28][n], sd: SW.frame % 991 }; this._shHit = 0; this._shShot = 0; }
      const w = this._shW; if (w && (w.t += G.hitstop > 0 ? 0 : 1) >= w.max && !(w.n === 1 && inSkill(this) && w.t < 90)) {
        this._shW = null; if (!this._shHit && this.state !== 'hurt') push({ k: 'SHR', x: this.x + (w.n === 1 ? 20 * (this.face || 1) : 0), y: this.y - (w.n === 3 ? 64 : 22), gy: this.y, face: this.face || 1, id, n: w.n, sd: w.sd, life: 47, max: 52 });   // nothing hit: it drops where it stood
      }
      if (w && this.state === 'hurt') this._shW = null;
      if (shots && shots.length > n0) for (let i = n0; i < shots.length; i++) { const q = shots[i]; if (!q || q._shN !== undefined) continue; q._shN = n; q._shI = id; if (abs(q.vx || 0) > 1.5) this._shShot = 1; }
    } catch (e) { SH.on = false; console.error('skill-show', e); }
    return r;
  };

  // ================= the wind-up: behind the fighter, then in front =================
  // what stands behind a fighter is dimmed, so the fighter still reads against it
  const DIM = new Map(), dim = pal => { let d = DIM.get(pal); if (!d) { const p = pal.p32, n = new Uint32Array(p.length); for (let i = 0; i < p.length; i++) if (p[i]) { const m = k => Math.round(((p[i] >>> k) & 255) * 0.5); n[i] = (255 << 24 | Math.min(255, m(16) + 14) << 16 | m(8) << 8 | m(0)) >>> 0; } d = { p32: n, css: pal.css }; DIM.set(pal, d); } return d; };
  const BX = 112, BY = 128;
  function windup(ctx, cam, p, front) {
    const w = p._shW, t = c1(w.t / w.max), L = emOf(w.id, w.n), K1 = lookOf(w.id, w.n), q = { m: K1.m, t: w.t >= w.max ? 0.15 : t * 0.8, sd: w.sd }, g = crumble(t); let al = t > 0.8 ? 1 - (t - 0.8) * 3 : 1, any = true;
    begin();
    if (SW.wild && SW.wild.is(w.id)) {   // a hero of beasts (js/wild-show.js): the beast itself looms behind them, no badge
      if (!front && w.n >= 2 && w.t < w.max) SW.wild.loom(ctx, w.id, w.n, p.x - cam.x, p.y - cam.y, p.face || 1, t, w.t);
      if (w.n === 1 && front) { const held = w.t >= w.max, pulse = held ? 0.5 + 0.5 * sin(w.t * 0.25) : 0; if (held) { al = 0.8; q.t = 0.25; } S.arc(q, BX + 4, BY - 21, 29 + pulse * 2, -68, 68, held ? 5 : 5 * (1 - t * 0.6), 1, held ? 1 : out(t * 3 + 0.2), 9); }
      else if (w.n === 4) S.arc(q, BX, BY - 21, 30, front ? 4 : 184, front ? 176 : 356, 3.4 * (1 - t) + 0.8, 0.34, 1, 9); else return;
      stamp(ctx, front ? K1.pal : dim(K1.pal), R(p.x - cam.x), R(p.y - cam.y), BX, BY, (p.face || 1) < 0, true, al); return;
    }
    if (w.n === 0) { if (!front) return; const u = out(t * 2.6); em(L, BX + 13 + t * 5, BY - 23, { r: 3 + 8.5 * u, a: 260 * (1 - u) + t * 70, g, sd: w.sd, one: t > 0.36 && t < 0.46 ? 4 : 0 }); }
    else if (w.n === 1) {
      if (!front) return; const held = w.t >= w.max, u = back(t * 3), pulse = held ? 0.5 + 0.5 * sin(w.t * 0.25) : 0;
      if (held) { al = 0.8; q.t = 0.25; S.arc(q, BX + 4, BY - 21, 31 + pulse * 2, -68, 68, 5, 1, 1, 9); em(L, BX + 35, BY - 21, { r: 13 + pulse * 2, sx: 0.6 }); }
      else { S.arc(q, BX + 2, BY - 21, 29, -70, 70, 5 * (1 - t * 0.6), 1, out(t * 3 + 0.2), 9); em(L, BX + 22, BY - 21, { r: 15, sx: Math.max(0.1, u * 0.72), g, sd: w.sd, one: t < 0.1 ? 4 : 0 }); }
    } else if (w.n === 2) {
      if (front) return; const u = back(t * 2.6); em(L, BX - 5, BY - 30, { r: 30 * u, a: (1 - u) * 50 + t * 14, g, sd: w.sd, one: t < 0.1 ? 4 : 0 }); al *= 0.95;
    } else if (w.n === 3) {
      if (!front) { const u = out(t * 2); S.lance(q, BX, BY + 1, -90, 96 * u, 15 * (1 - t * 0.7), 1); S.lance(q, BX - 16, BY + 1, -90, 54 * u, 7 * (1 - t), 1); S.lance(q, BX + 16, BY + 1, -90, 54 * u, 7 * (1 - t), 1); }
      else { const u = back(t * 2.2); em(L, BX, BY - 44 - 24 * u, { r: 17 * u, sx: t < 0.4 ? cos(t * 2.5 * PI * 2) * 0.9 + 0.1 : 1, g, sd: w.sd, one: t > 0.4 && t < 0.45 ? 4 : 0 }); }
    } else {
      any = false; for (let i = 0; i < 3; i++) { const a = t * 520 + i * 120, s = sin(a * RAD); if ((s > 0) !== front) continue; any = true; const d = 30 * back(t * 2.4); em(L, BX + cos(a * RAD) * d, BY - 21 + s * d * 0.34, { r: 8.5 + s * 1.5, a: t * 300, g, sd: w.sd + i }); }
      S.arc(q, BX, BY - 21, 30, front ? 4 : 184, front ? 176 : 356, 2.6 * (1 - t) + 0.8, 0.34, 1, 9); any = true;
    }
    if (any) stamp(ctx, front ? K1.pal : dim(K1.pal), R(p.x - cam.x), R(p.y - cam.y), BX, BY, (p.face || 1) < 0, true, al);
  }
  const _pd = P.draw;
  P.draw = function (ctx, cam) {
    const w = SH.on && !this.dead && this.state !== 'ult' && this._shW;
    if (w) try { windup(ctx, cam, this, false); } catch (e) { SH.on = false; console.error('skill-show', e); }
    const r = _pd.apply(this, arguments);
    if (w && SH.on) try { windup(ctx, cam, this, true); } catch (e) { SH.on = false; console.error('skill-show', e); }
    return r;
  };

  // ================= the shot on its way =================
  let ribs = 0, ribF = -1;
  function ribbon(ctx, cam, s) {
    if (ribF !== SW.frame) { ribF = SW.frame; ribs = 0; }
    const vx = s._kpDx || 0, vy = s._kpDy || 0, sp = Math.hypot(vx, vy); if (sp < 1.6 || sp > 40 || ribs++ > 7) return;
    const n = s._shN || 0, K1 = lookOf(s._shI, n), a = Math.atan2(vy, vx), w = Math.max(4, Math.min(10, ((s.r ? s.r * 2 : s.h) || 8) * 0.6)) * [1, 0.95, 1.2, 1.35, 1][n], len = Math.min(76, 16 + sp * 7) * (ribs > 3 ? 0.6 : 1), f = SW.frame >> 1;
    const ox = 130, oy = 88, c = cos(a), z = sin(a), P2 = (u, v) => [ox - u * c - v * z, oy - u * z + v * c];
    // one half-width across at distance u behind the head, by skill: straight, forked, waved, toothed, beaded
    const side = (u, k, e) => { const v = 1 - u; return w * k * (n === 2 ? (0.25 + v * 0.8) * (1 + 0.3 * sin(u * 11 - f * 1.3 + (e > 0 ? 0 : 1.6))) : n === 3 ? v * (((u * 7 + f * 0.5) % 1) * 0.75 + 0.55) : n === 4 ? v * (abs(sin(u * 9 - f * 0.9)) * 0.9 + 0.25) : v); };
    begin();
    for (const [c0, k, l] of [[1, 1.25, 1], [2, 0.95, 0.88], [3, 0.55, 0.68], [4, 0.25, 0.46]]) {
      if (n === 1) for (const e of [-1, 1]) { const o = []; for (let i = 0; i <= 8; i++) { const u = i / 8; o.push(P2(u * len * l, e * (w * 0.9 * sin(u * 2.4)) + side(u, k * 0.6, 1))); } for (let i = 8; i >= 0; i--) { const u = i / 8; o.push(P2(u * len * l, e * (w * 0.9 * sin(u * 2.4)) - side(u, k * 0.6, -1))); } S.fill([o], c0); }
      else { const o = []; for (let i = 0; i <= 14; i++) { const u = i / 14; o.push(P2(u * len * l, side(u, k, 1))); } for (let i = 14; i >= 0; i--) { const u = i / 14; o.push(P2(u * len * l, -side(u, k, -1))); } S.fill([o], c0); }
    }
    stamp(ctx, K1.pal, R(s.x - cam.x), R(s.y - cam.y), ox, oy, false, true, 0.92);
    // prints of the emblem left on the way
    if (G.hitstop <= 0 && s._shP !== SW.frame) { s._shP = SW.frame; s._shD = (s._shD === undefined ? 14 : s._shD) + sp; if (s._shD > [34, 40, 30, 26, 38][n]) { s._shD = 0; if (count('SHE') < 9) push({ k: 'SHE', x: s.x - vx, y: s.y - vy, id: s._shI, n, r: Math.max(6, Math.min(12, w * 1.15)), a: SW.frame * 17 % 360, face: vx < 0 ? -1 : 1, sd: SW.frame % 991, life: 15, max: 15 }); } }
  }
  const Z = SW.Zone && SW.Zone.prototype;
  if (Z && Z.draw) {
    const _zd = Z.draw;
    Z.draw = function () {
      if (SH.on && this.shots) for (const s of this.shots) if (s && s._shI && s._kpW && !s._shWr && typeof s.draw === 'function') { s._shWr = 1; const d = s.draw; s.draw = function (ctx, cam) { if (SH.on && !this.gone) { try { ribbon(ctx, cam, this); } catch (e) { SH.on = false; console.error('skill-show', e); } } return d.apply(this, arguments); }; }
      return _zd.apply(this, arguments);
    };
  }

  // ================= the hit =================
  const STR = { throw: 'lunge', slash: 'slash', burst: 'spin', ground: 'slam', rise: 'rise', dive: 'heel', dash: 'lunge', blink: 'ex', summon: 'ring', vortex: 'spin' };
  // the yellow star of js/moves.js ('hit'): in a skill, a print of the emblem stands in for it
  SH.own = (name, x, y, size) => {
    const p = G.player; if (!SH.on || !KP.on || name !== 'hit' || !p || !G.state || p.state === 'attack' || p.state === 'airatk' || p.state === 'ult' || !(E[G.state.hero] || G.state.hero === 'itsuki')) return false;
    if (count('SHE') < 9) push({ k: 'SHE', x, y, id: G.state.hero, n: p._kpSlot || 0, r: Math.min(16, (size || 48) / 5), a: SW.frame * 31 % 360, face: p.face || 1, sd: SW.frame % 991, life: 14, max: 14 }); return true;
  };
  const _oh = G.onHit;
  G.onHit = function (atk, e, b) {
    const r = _oh.apply(this, arguments);
    try {
      const p = G.player; if (!SH.on || !KP.on || !atk || atk.team !== 'player' || !atk.energy || !p || !b || !e || !G.state || p.state === 'ult') return r;
      const id = G.state.hero, n = p._kpSlot || 0, now = SW.frame, x = b.x + b.w / 2, y = b.y + b.h / 2, src = atk.srcX !== undefined ? atk.srcX : p.x, f = Math.sign(x - src) || p.face || 1, big = !!(atk.heavy || atk.launch || atk.down);
      if (now - (p._kpAt || -999) > 240) return r;
      const nth = p._shHit = (p._shHit || 0) + 1, gap = e._shAt === undefined ? 999 : now - e._shAt;
      if (nth === 1 && !p._shShot && abs(x - p.x) < 78) { const k = STR[hitsOf(id)[n]]; push({ k: 'SHS', own: p, x: p.x, y: p.y, face: p.face || 1, id, n, st: k, z: [1.2, 1.25, 1.45, 1.55, 1.4][n], sd: now % 991, life: 15, max: 15 }); }
      if (gap < 13 && !(big && gap > 6)) { if (gap > 3) push({ k: 'SHE', x: x + f * 6, y: y + (h2(now, 3) - 0.5) * 22, id, n, r: 8, a: now * 40 % 360, face: f, sd: now % 991, life: 12, max: 12 }); return r; }   // a string of quick hits: chips between the full ones
      e._shAt = now;
      const m = LIFE[n] + (big ? 3 : 0), gy = p.onGround ? Math.max(b.y + b.h, p.y) : b.y + b.h;
      push({ k: 'SHH', f0: now, x, y, gy, face: f, id, n, h: hitsOf(id)[n], r: SIZE[n] * (big ? 1.14 : 1) * (nth > 1 ? 0.88 : 1), sd: now % 991, life: m, max: m });
      push({ k: 'SHR', x, y, gy, face: f, id, n, big, liquid: id === 'maren' || id === 'nami' || (id === 'itsuki' && n === 4), sd: now % 991, life: 58, max: 58 });
    } catch (er) { console.error('skill-show', er); }
    return r;
  };

  // what is knocked loose: rock and iron drop, bounce and lie; feathers, petals and hair drift down; sparks and drops fly and go out
  const HOW = { stone: 0, metal: 0, bronze: 0, magma: 0, bone: 0, wood: 0, gold: 0, crystal: 0, ice: 0, glass: 0, china: 0, lacquer: 0, gem: 0, honey: 0, plume: 1, petal: 1, paper: 1, leaf: 1, fur: 1, cloth: 1, glow: 2, slime: 3, smoke: 3 };
  function debris(PC, q, T, g) {
    const KD = SW.emblems.KIND, big = q.big ? 1.3 : 1, n = Math.min(12, (q.n >= 2 ? 9 : 7) + (q.big ? 2 : 0));
    for (let i = 0; i < n; i++) {
      const M = PC[(h2(i, q.sd + 11) * PC.length * 1.5 | 0) % PC.length], K = M.k[1]; let how = 0; for (const k in HOW) if (KD[k] === K) { how = HOW[k]; break; } if (KD.glass === K && q.liquid) how = 3;
      const a0 = h2(i, q.sd) - 0.32, r0 = h2(i, q.sd + 5), sz = (how === 1 ? 4.4 : 3.6) + h2(i, q.sd + 7) * 3.2 * big;
      if (how === 0) {   // thrown, one bounce, then still
        const vx = a0 * 3.8 * big, vy = -2.2 - r0 * 2.8 * big, G1 = 0.34, H = Math.max(4, g + 5), t1 = (-vy + Math.sqrt(vy * vy + 2 * G1 * H)) / G1, v2 = -(vy + G1 * t1) * 0.32, t2 = -2 * v2 / G1, u = Math.min(T, t1), w = T > t1 ? Math.min(T - t1, t2) : 0, x = vx * u + vx * 0.45 * w, y = T <= t1 ? -5 + vy * u + G1 * u * u / 2 : g - 1 + v2 * w + G1 * w * w / 2;
        S.pic(M, X0 + x, Y0 + Math.min(g - sz * 0.25, y), sz / 10, 1, i * 1.3 + (u + w * 0.5) * (vx > 0 ? 0.27 : -0.27), c1((T - 34 - i * 2) / 16), q.sd + i);
      } else if (how === 1) {   // drifts, rocking from side to side
        const vx = a0 * 2.6, vy = -1.4 - r0 * 1.5, u = Math.min(T, 60), y0 = -8 + vy * 9 * (1 - Math.pow(0.86, u)) + u * 0.62, y = Math.min(g - 1.5, y0), on = y0 >= g - 1.5, x = vx * 9 * (1 - Math.pow(0.88, u)) + (on ? 0 : sin(u * 0.16 + i * 2) * 5);
        S.pic(M, X0 + x, Y0 + y, sz / 10, on ? 1 : 0.35 + 0.65 * abs(cos(u * 0.11 + i)), i * 1.7 + (on ? 0 : sin(u * 0.16 + i) * 0.9), c1((T - 36 - i * 2) / 14), q.sd + i);
      } else if (how === 2) { const vx = a0 * 4.6, vy = -1.2 - r0 * 3, k = Math.pow(0.9, T), life = 20 + r0 * 18; if (T < life) S.pic(M, X0 + vx * 9 * (1 - k), Y0 - 6 + vy * 9 * (1 - k) + T * T * 0.012, sz / 10 * (1.15 - T / life), 1, i + T * 0.1, c1((T / life - 0.55) * 2), q.sd + i); }
      else { const vx = a0 * 3.6, vy = -2 - r0 * 2.4, G1 = 0.3, H = Math.max(4, g + 5), t1 = (-vy + Math.sqrt(vy * vy + 2 * G1 * H)) / G1; if (T < t1) S.pic(M, X0 + vx * T, Y0 - 5 + vy * T + G1 * T * T / 2, sz / 10, 0.85, Math.atan2(vx, -(vy + G1 * T)) + PI, 0, q.sd + i); else S.pic(M, X0 + vx * t1, Y0 + g - 0.6, sz / 10 * 1.5, 1, PI / 2, c1((T - t1 - 8) / 18), q.sd + i); }   // splashes flat
    }
  }

  // ================= drawing: under the numbers and the hero's own effects, over the fighters =================
  const _fd = fx.draw;
  fx.draw = function (ctx, cam) {
    if (SH.on) for (const q of fx.list) {
      if (q.k !== 'SHH' && q.k !== 'SHE' && q.k !== 'SHS' && q.k !== 'SHR') continue;
      try {
        if (SW.wild && SW.wild.is(q.id) && q.k !== 'SHS') {   // js/wild-show.js: claws, jaws, talons, broken ground, water, ice
          const WL = SW.wild, X = R(q.x - cam.x), Y = R(q.y - cam.y), g = R(q.gy - q.y), f = q.face < 0 ? -1 : 1, T = q.max - q.life;
          if (q.k === 'SHH') WL.HIT[q.id][q.n](ctx, q, X, Y, Y + Math.max(10, Math.min(60, g)), f, Math.min(0.999, T / q.max), SW.frame - q.f0);
          else if (q.k === 'SHR') { if (T >= 3) WL.scatter(ctx, X, Y, WL.pieces(q.id, q.n), T - 3, Math.min(80, g), Math.min(13, (q.n >= 2 ? 10 : 7) + (q.big ? 3 : 0)), q.big ? 1.25 : 1, q.sd, f); }
          else { const L = WL.pieces(q.id, q.n); SW.sculpt.blit(ctx, WL.bit(L[q.sd % L.length], q.sd, (q.a || 0) * RAD + T * 0.2), X, Y + T * 0.4, f, 1 - c1(T / q.max * 1.6 - 0.6)); }
          continue;
        }
        const t = 1 - q.life / q.max, L = emOf(q.id, q.n), K1 = lookOf(q.id, q.n), m = { m: K1.m, t, sd: q.sd }, X = R(q.x - cam.x), Y = R(q.y - cam.y);
        begin();
        if (q.k === 'SHH') { white = SW.frame - q.f0 < 2; HIT[q.h](m, L, q.r, t, Y0 + Math.max(12, Math.min(54, R(q.gy - q.y)))); stamp(ctx, K1.pal, X, Y, X0, Y0, q.face < 0, true, t > 0.85 ? 1 - (t - 0.85) * 4 : 1); }
        else if (q.k === 'SHE') { em(L, X0, Y0, { r: q.r * (1 - t * 0.25), a: q.a, g: c1(t * 1.5 - 0.35), sd: q.sd, one: t < 0.25 ? 0 : t < 0.55 ? 2 : 1 }); stamp(ctx, K1.pal, X, Y, X0, Y0, q.face < 0, true, 0.9); }
        else if (q.k === 'SHS') { const o = q.own, on = o && !o.dead && abs(o.x - q.x) < 60; SP.STROKE[q.st](m, SP.OX, SP.OY, q.z, 0.7 + 0.3 * out(t * 4)); stamp(ctx, K1.pal, on ? R(o.x - cam.x) : X, on ? R(o.y - cam.y) : Y, SP.OX, SP.OY, q.face < 0, true, t > 0.8 ? 1 - (t - 0.8) * 3 : 1); }
        else {   // pieces of it fall, lie there and go out
          const T = q.max - q.life - 5; if (T < 0) continue; const g = Math.min(78, R(q.gy - q.y)), PC = SW.emblems && SW.emblems.on && SW.emblems.pieces(q.id, q.n);
          if (PC) debris(PC, q, T, g);
          else for (let i = 0; i < 5; i++) { const vx = (h2(i, q.sd) - 0.35) * 2.6, vy = -1.6 - h2(i, q.sd + 5) * 2.4, fl = (-vy + Math.sqrt(vy * vy + 0.5 * Math.max(4, g + 6))) / 0.25, u = Math.min(T, fl), y = Math.min(g - 2, -6 + vy * u + 0.125 * u * u); em(L, X0 + vx * u * 1.1, Y0 + y, { r: 4.6 + (i % 2) * 1.4, sx: 1, a: i * 70 + u * (vx > 0 ? 13 : -13), g: c1((T - 26 - i * 3) / 20), sd: q.sd + i }); }
          stamp(ctx, K1.pal, X, Y, X0, Y0, q.face < 0, true, 0.95);
        }
      } catch (e) { SH.on = false; console.error('skill-show', e); break; }
    }
    return _fd.apply(this, arguments);
  };
})();
