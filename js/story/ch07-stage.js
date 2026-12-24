'use strict';
// Shattered Worlds - the places of the film's seventh episode as places to play in (chapter 7), on the film's own set
// (MV.ep7 in js/film/ep07.js), and the small jobs of the chapter.
//   set: 'grove' (the old platform under the one tree; js/story/boss-sen.js)
//   inside the film's own shots: a quiet step over the glass (D), hit the post (U), hold the storm in while Sen counts
//   (hold S), all of it into one hand (hold U; twice: it will not stay, and then it does), go and help (A), look up (W)
//   Storm Pierce (W + U) is born under this tree: until the story has taught it, W + U is the old up-angled dart.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep7 || !C || !C.SETS || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E7 = MV.ep7, W = Y.W, GOLD = '#ffe27a', clamp = SW.clamp, TREE = E7.TREE;
  const X7 = SW.ch7 = {};

  // ---------- the set ----------
  C.SETS.grove = { zone: 'metro', ref: TREE, lo: 344, hi: 806, tint: ['#1a0a2a', 0.1], build(S, g, st) {
    const z = st.zone; st.decor = z.decor; z.decor = z.decor.filter(d => !(d.kind === 'bones' && d.x - st.off > 260 && d.x - st.off < 900));   // (the station's old bones are not in these pictures)
    const h = E7.grove(S, { noLamp: true }); h.sh = E7.shaft(S); return h; } };
  Object.assign(C.AT, { sen: ['grove', 470], spar: ['grove', 458], spar2: ['grove', 520] });

  // ---------- Storm Pierce waits for chapter 7 ----------
  const locked = X7.locked = () => { const s = G.state; return !!(s && s.tale && s.hero === 'kael' && G.scene === 'play' && s.abilities && !s.abilities.storm_pierce && (s.tale.ch || 1) <= 7 && !(s.tale.done && s.tale.done[7])); };
  window.addEventListener('load', () => {
    const P = SW.Player && SW.Player.prototype, KP = SW.kaelPierce; if (!P || !KP || P._sp7) return; P._sp7 = 1;
    const us = P.useSkill; P.useSkill = function () { if (!KP.on || !locked()) return us.apply(this, arguments); KP.on = false; try { return us.apply(this, arguments); } finally { KP.on = true; } };
    const has = G.has; G.has = id => (id === 'storm_pierce' && locked() ? false : has(id));
  });

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const bar = (c, k, col, lo, hi) => { const x = 960, y = 880, w = 520, h = 24; c.fillStyle = '#05080e'; c.fillRect(x - w / 2 - 8, y - h / 2 - 6, w + 16, h + 12); c.fillStyle = '#2a2430'; c.fillRect(x - w / 2, y - h / 2, w, h); if (lo != null) { c.fillStyle = '#3f5a3a'; c.fillRect(x - w / 2 + w * lo, y - h / 2, w * (hi - lo), h); } c.fillStyle = col || GOLD; c.fillRect(x - w / 2, y - h / 2, Math.round(w * clamp(k, 0, 1)), h); if (lo != null) { c.fillStyle = '#ffffff'; c.fillRect(x - w / 2 - 1 + w * lo, y - h / 2 - 5, 3, h + 10); c.fillRect(x - w / 2 - 1 + w * hi, y - h / 2 - 5, 3, h + 10); } };
  const prompt = function* (S, en, zh, ok, lim) { const off = over(S, c => say2(c, W(en, zh), 190, GOLD)); for (let i = 0; i < (lim || 1500) && !ok(); i++) yield 1; off(); };
  E7.creep = function* (S, kael, i) { yield* prompt(S, 'D: one step. Quietly', 'D：迈一步。轻一点', () => tap('right') || I.held('right')); };
  E7.aim = function* (S, kael) { yield* prompt(S, 'U: hit the post', 'U：打那根桩子', () => tap('skill')); };
  E7.help = function* (S, kael) { yield* prompt(S, 'A: go and help her', 'A：过去帮她', () => I.held('left')); S.pose(kael, 'walk'); for (let i = 0; i < 8; i++) { kael.x -= 0.8; yield 1; } S.pose(kael, 'idle'); };
  E7.look = function* (S, kael) { yield* prompt(S, 'W: look up', 'W：往上看', () => I.held('up')); };
  // hold it in while he counts; it does not want to be held
  E7.hold = function* (S, kael, sen) {
    const q = { n: 1, k: 0, t: 0, slip: 0, idle: 0 };
    const off = over(S, c => { say2(c, W('Hold S: hold the storm in', '按住 S：把雷憋住'), 190, GOLD); say2(c, '... ' + q.n, 300, '#ffffff', 72); bar(c, q.k, q.k > 0.7 ? '#ff8a5a' : GOLD); });
    for (let t = 0; t < 4000 && q.n < 13; t++) {
      const held = I.held('down') || q.idle > 420;
      if (held) { q.t++; q.k = Math.min(1, q.k + 0.0038); if (q.t % 22 === 0) { q.n++; S.sfx('blip', 480 + q.n * 34); } kael.tremble = q.k > 0.45 ? 1 : 0; if (t % 11 === 0) fx.spark(kael.x + ((t * 7) % 17) - 8, kael.y - 10 - (t * 5) % 24, GOLD, 2 + Math.round(q.k * 4), 1.4); }
      else { q.idle++; if (q.n > 2 && q.slip < 3) { q.slip++; q.n = Math.max(1, q.n - 4); q.k = Math.max(0, q.k - 0.3); S.sfx('zap'); fx.spark(kael.x, kael.y - 22, GOLD, 12, 2.4); S.shake(2, 6); S.emote(kael, 'sweat', 30); yield 24; } }
      yield 1;
    } kael.tremble = 0; off();
  };
  // all of it into one hand: the first time it will not stay; the second time it is the size of an apple, and it stays
  E7.gather = function* (S, kael, h, n) {
    if (n === 1) {
      const off = over(S, c => { say2(c, W('Hold U: all of it, into one hand', '按住 U：全部，放进一只手里'), 190, GOLD); bar(c, (h.k - 0.4) / 1.4, h.k > 1.2 ? '#ff8a5a' : GOLD); });
      for (let t = 0; t < 1400 && h.k < 1.8; t++) { if (I.held('skill') || t > 600) h.k = Math.min(1.8, h.k + 0.018); else h.k = Math.max(0.4, h.k - 0.005); kael.tremble = h.k > 1 ? 1 : 0; if (t % 14 === 0) S.sfx('blip', 300 + h.k * 500); yield 1; } off(); return;
    }
    const q = { ok: 0, pops: 0, t: 0 }, LO = 0.9, HI = 1.3, f = k => (k - 0.2) / 1.6;
    const off = over(S, c => { say2(c, W('U: feed it.  Let go: ease it.  Keep it the size of an apple', 'U：喂它。松开：让它缓一缓。保持苹果那么大'), 190, GOLD, 36); bar(c, f(h.k), h.k > HI ? '#ff8a5a' : h.k < LO ? '#9a9aa8' : '#fff0a8', f(LO), f(HI)); say2(c, q.ok > 20 ? W('...', '……') + ' ' + Math.round(q.ok / 150 * 100) + '%' : ' ', 950, '#ffffff', 30); });
    for (; q.t < 2600 && q.ok < 150; q.t++) {
      const auto = q.t > 1500 || q.pops >= 3, held = auto ? h.k < 1.08 : I.held('skill');
      h.k += held ? 0.011 : -0.0075; h.k += Math.sin(q.t * 0.13) * 0.002; if (h.k < 0.25) h.k = 0.25;
      if (h.k >= LO && h.k <= HI) q.ok++; else q.ok = Math.max(0, q.ok - 2);
      kael.tremble = h.k > HI ? 1 : 0; if (q.t % 16 === 0) S.sfx('blip', 260 + h.k * 300);
      if (h.k > 1.75) { q.pops++; h.k = 0.3; q.ok = 0; S.sfx('zap'); S.shake(3, 8); fx.spark(kael.x + kael.face * 6, kael.y - 20, GOLD, 16, 2.6); fx.ring(kael.x + kael.face * 6, kael.y - 20, GOLD, 3, 22, 12); S.emote(kael, 'sweat', 30); yield 26; }
      yield 1;
    } kael.tremble = 0; off(); S.tween(h, { k: 1.1 }, 20, 'out'); S.sfx('perfect'); yield 24;
  };
})();
