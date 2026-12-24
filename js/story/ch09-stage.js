'use strict';
// Shattered Worlds - the place of the film's ninth episode as a place to play in (chapter 9): the whole floor of the
// Stone Bowl (set 'bowl9', built by MV.ep9.bowlSet in js/film/ep09.js), who stands round it in each bout, and the small
// jobs inside the film's own shots: look up for the sky (W), close the hand (J), the oath (J), gather the light (hold U),
// the wreath (S). The four bouts and the Storm Pierce are in js/story/boss-bowl.js.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep9 || !C || !C.SETS || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E9 = MV.ep9, W = Y.W, GOLD = '#ffe27a', R = art.rect, stand = X4.stand, behind = X4.behind, mine = X4.mine, sfx = (n, a) => SW.audio.sfx(n, a);
  const X9 = SW.ch9 = {};

  // ---------- the set ----------
  C.SETS.bowl9 = { zone: 'pit', ref: 240, lo: 104, hi: 352, build(S, g) { const pr = E9.bowlSet(S, g, {}); return { deep: pr[0], big: pr[1] }; } };
  Object.assign(C.AT, { hollis: ['bowl9', 160], pyra: ['bowl9', 196], nyra9: ['bowl9', 196], aldric: ['bowl9', 200], pierce: ['bowl9', 190] });

  // who stands where while Kael fights `foe`: Deepline's corner, the Surface's bench, the Sky on its dais, the herald
  const BENCH = ['pyra', 'hollis', 'brakk'], SKY = ['aldric', 'nyra', 'isolde'], OUT = { hollis: [], pyra: ['hollis'], nyra9: ['hollis', 'pyra'], aldric: ['hollis', 'pyra', 'nyra'], pierce: ['hollis', 'pyra', 'nyra'] };
  X9.begin = function (z, key, x0) {
    const st = C.stage(z, 'bowl9'), s = T.run.st, p = G.player, foe = key === 'nyra9' ? 'nyra' : key === 'pierce' ? 'aldric' : key; X3.clear(z); C.full(); C.place(st, x0, 1); C.check(st, x0); p.invuln = 40;
    Object.assign(s, { st, t: 0, done: 0, kb: null, cap: null, boss: null });
    [['rook', 22, -4, 'idle'], ['ferra', 40, -4, 'idle'], ['sable', 58, -5, 'cross'], ['nami', 92, -1, 'cross']].forEach(a => behind(st, stand(st, a[0], a[1], { dy: a[2], face: 1, pose: a[3] })));
    mine(st, { x: 0, y: 0, update() { }, draw(c, cam) { const x = Math.round(st.X(76) - cam.x), y = Math.round(st.g - cam.y); R(c, '#2a1c12', x - 10, y - 12, 20, 12); R(c, '#6a4a2a', x - 9, y - 11, 18, 10); R(c, '#8a6a3e', x - 9, y - 11, 18, 2); R(c, '#2a1c12', x - 1, y - 11, 2, 10); } });
    behind(st, stand(st, 'sen', 76, { dy: -9, face: 1, pose: 'sit' })); behind(st, stand(st, 'boy', 8, { sheet: 'kid', face: 1 }));
    BENCH.filter(id => id !== foe).forEach((id, i) => behind(st, stand(st, id, 364 + i * 18, { face: -1, dy: -4, pose: OUT[key].includes(id) ? 'cross' : 'idle' })));
    SKY.filter(id => id !== foe).forEach(id => behind(st, stand(st, id, E9.HOME[id], { face: -1, dy: -E9.DAIS.h, pose: 'cross' })));
    behind(st, stand(st, 'herald', 344, { sheet: 'guard', face: -1, dy: -5 }));
    X6.voice(st); return st;
  };

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const prompt = function* (S, en, zh, ok, lim) { const off = over(S, c => say2(c, W(en, zh), 190, GOLD)); for (let i = 0; i < (lim || 1500) && !ok(); i++) yield 1; off(); };
  E9.sky = function* (S, kael) { yield* prompt(S, 'W: look up. The sky answers', 'W：抬头。天会回答', () => I.held('up') || tap('up')); sfx('awaken'); };
  E9.fist = function* (S, kael) { yield* prompt(S, 'J: close your hand', 'J：把手握紧', () => tap('attack')); };
  E9.oath = function* (S, kael) { yield* prompt(S, 'J: "I won\'t dodge."', 'J：“不躲。”', () => tap('attack')); };
  E9.bow = function* (S, kael) { yield* prompt(S, 'S: lower your head for the wreath', 'S：低头，戴上花环', () => I.held('down') || tap('down')); S.pose(kael, 'headdown'); yield 16; S.pose(kael, 'idle'); };
  // the light comes into the hand: all of it, as under the tree
  E9.gather = function* (S, kael, hd) {
    const q = { t: 0, idle: 0 }, bar = c => { const x = 960, y = 880, w = 520, h = 24, k = Math.max(0, Math.min(1, (hd.k - 0.8) / 1.4)); c.fillStyle = '#05080e'; c.fillRect(x - w / 2 - 8, y - h / 2 - 6, w + 16, h + 12); c.fillStyle = '#2a2430'; c.fillRect(x - w / 2, y - h / 2, w, h); c.fillStyle = GOLD; c.fillRect(x - w / 2, y - h / 2, Math.round(w * k), h); };
    const off = over(S, c => { say2(c, W('Hold U: all of it, into one hand', '按住 U：全部，放进一只手里'), 190, GOLD); bar(c); });
    for (; q.t < 1800 && hd.k < 2.2; q.t++) { if (I.held('skill') || q.idle > 420) hd.k = Math.min(2.2, hd.k + 0.014); else { q.idle++; hd.k = Math.max(0.8, hd.k - 0.004); } if (q.t % 14 === 0) sfx('blip', 300 + hd.k * 260); if (q.t % 30 === 0) S.shake(1, 8); yield 1; }
    off(); sfx('perfect'); yield 14;
  };
})();
